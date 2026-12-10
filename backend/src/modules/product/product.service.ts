import { IDatabase, IMain } from "pg-promise";
import { httpError } from "../../utils/http-error.js";
import { UpdateProductBody } from "./product.schema.js";

interface DummyProduct {
    id: number;
    sku: string;
    title: string;
    price: number;
    images: string[];
    stock: number;
    description?: string;
}

interface StoredProduct {
    id: number;
    sku: string;
    title: string;
    price: number;
    image: string | null;
    description: string | null;
    stock: number;
}

const UPDATABLE: (keyof UpdateProductBody)[] = ["title", "price", "image", "description"];

const PAGE_SIZE = 100;
const SELECT = "id,sku,title,description,price,images,stock";

async function fetchAllDummyProducts(): Promise<DummyProduct[]> {
  const all: DummyProduct[] = [];
  let skip = 0;
  let total = Infinity;

  while (skip < total) {
    const res = await fetch(
      `https://dummyjson.com/products?limit=${PAGE_SIZE}&skip=${skip}&select=${SELECT}`,
      { signal: AbortSignal.timeout(10_000) }
    );
    if (!res.ok) throw httpError(502, "Failed to fetch products from DummyJSON");

    const page = (await res.json()) as { products: DummyProduct[]; total: number };
    if (page.products.length === 0) break;

    all.push(...page.products);
    total = page.total;
    skip += page.products.length;
  }
  return all;
}

export const importProduct = async (db: IDatabase<unknown>, pgp: IMain) => {
    const products = await fetchAllDummyProducts()

    const bySku = new Map(products.filter(p => p.sku).map(p => [p.sku, p]));


    const rows = [...bySku.values()].map(p => ({
        external_id: p.id,
        sku: p.sku,
        title: p.title,
        price: p.price,
        image: p.images?.[0] ?? null,
        description: p.description ?? null,
    }));


    return db.tx(async t => {

        const inserted = await t.any<{ sku: string}>(
            pgp.helpers.insert(rows, ["external_id", "sku", "title", "price", "image", "description"], "products") +
            " ON CONFLICT (sku) DO NOTHING RETURNING sku"
        )

        const initial = inserted
        .map(({ sku }) => ({ sku, qty: bySku.get(sku)!.stock}))
        .filter(row => row.qty > 0);

        if(initial.length > 0) {
            await t.none(
                pgp.helpers.insert(initial, ["sku", "qty"], "adjustment_transactions")
            )
        }

        return {
            fetched: rows.length,
            inserted: inserted.length,
            skipped: rows.length - inserted.length,
        }
    })
}

export const getAllProducts = async (db: IDatabase<unknown>, page: number, limit: number) => {
    const { total: rawTotal } = await db.one<{ total: number }>(
        "SELECT COUNT(*)::int AS total FROM products"
    );
    const total = Number(rawTotal);
    const data = await db.any<StoredProduct>(
        "SELECT p.id, p.sku, p.title, p.price::double precision AS price, p.image, p.description, " +
        "COALESCE(SUM(at.qty), 0)::int AS stock " +
        "FROM products p " +
        "LEFT JOIN adjustment_transactions at ON at.sku = p.sku " +
        "GROUP BY p.id, p.sku, p.title, p.price, p.image, p.description " +
        "ORDER BY p.id DESC " +
        "LIMIT $1 OFFSET $2",
        [limit, (page - 1) * limit]
    );

    return {
        data,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    };
}

export const getProductBySku = async (db: IDatabase<unknown>, sku: string) => {
    const product = await db.oneOrNone<StoredProduct>(
        "SELECT p.id, p.sku, p.title, p.price::double precision AS price, p.image, p.description, " + 
        "COALESCE(SUM(at.qty), 0)::int AS stock " +
        "FROM products p " +
        "LEFT JOIN adjustment_transactions at ON at.sku = p.sku " +
        "WHERE p.sku = $1 " +
        "GROUP BY p.id, p.sku, p.title, p.price, p.image, p.description",
        [sku]
    );

    if (!product) throw httpError(404, "Product not found");
    return product;
}

export const createProduct = async (
    db: IDatabase<unknown>,
    pgp: IMain,
    product: {
        sku: string;
        title: string;
        price: number;
        image: string;
        description?: string;
    }
) => {
    const row = {
        sku: product.sku,
        title: product.title,
        price: product.price,
        image: product.image,
        description: product.description ?? null,
    };

    return db.one<StoredProduct>(
        pgp.helpers.insert(
            row,
            ["sku", "title", "price", "image", "description"],
            "products"
        ) +
        " RETURNING id, sku, title, price::double precision AS price, image, description, 0::int AS stock"
    );
}

export const updateProduct = async (
    db: IDatabase<unknown>,
    pgp: IMain,
    sku: string,
    changes: UpdateProductBody
) => {

  const columns = UPDATABLE.filter((k) => changes[k] !== undefined);
  if (columns.length === 0) throw httpError(400, "No fields to update");

    const product = await db.oneOrNone<StoredProduct>(
      pgp.helpers.update(changes, columns, "products") +
      ", updated_at = now()" +
        " WHERE sku = $1 RETURNING id, sku, title, price::double precision AS price, image, description, " +
        "COALESCE((SELECT SUM(qty) FROM adjustment_transactions WHERE sku = $1), 0)::int AS stock",
        [sku]
    );
    if (!product) throw httpError(404, "Product not found");
    return product;
}

export const deleteProduct = async (db: IDatabase<unknown>, sku: string) => {
    const res = await db.result("DELETE FROM products WHERE sku = $1", [sku]);
    if (res.rowCount === 0) throw httpError(404, "Product not found");
};