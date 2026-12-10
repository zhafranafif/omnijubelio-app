import assert from "node:assert/strict";
import { test } from "node:test";
import type { IDatabase, IMain, ITask } from "pg-promise";
import type { UpdateProductBody } from "../src/modules/product/product.schema.js";
import {
    createProduct,
    deleteProduct,
    getAllProducts,
    getProductBySku,
    importProduct,
    updateProduct,
} from "../src/modules/product/product.service.js";

test("getAllProducts returns the requested page and calculated page count", async () => {
    const product = {
        id: 1,
        sku: "SKU-1",
        title: "Test product",
        price: 12.5,
        image: null,
        description: null,
        stock: 3,
    };
    const db = {
        one: async () => ({ total: "9" }),
        any: async (_query: string, values: number[]) => {
            assert.deepEqual(values, [4, 4]);
            return [product];
        },
    } as unknown as IDatabase<unknown>;

    assert.deepEqual(await getAllProducts(db, 2, 4), {
        data: [product],
        page: 2,
        limit: 4,
        total: 9,
        totalPages: 3,
    });
});

test("getProductBySku rejects when the product does not exist", async () => {
    const db = {
        oneOrNone: async () => null,
    } as unknown as IDatabase<unknown>;

    await assert.rejects(getProductBySku(db, "missing"), {
        statusCode: 404,
        message: "Product not found",
    });
});

test("importProduct paginates DummyJSON and imports unique SKUs with initial stock", async (t) => {
    const originalFetch = globalThis.fetch;
    const requestUrls: URL[] = [];
    globalThis.fetch = async (input) => {
        const url = new URL(String(input));
        requestUrls.push(url);
        const page = url.searchParams.get("skip") === "0"
            ? {
                products: [
                    { id: 1, sku: "SKU-A", title: "A", price: 10, images: ["a-original.png"], stock: 3 },
                    { id: 2, sku: "SKU-B", title: "B", price: 20, images: ["b.png"], stock: 0 },
                ],
                total: 4,
            }
            : {
                products: [
                    { id: 4, sku: "SKU-A", title: "A duplicate", price: 11, images: ["a.png"], stock: 4 },
                    { id: 3, sku: "SKU-C", title: "C", price: 30, images: ["c.png"], stock: 5 },
                ],
                total: 4,
            };
        return new Response(JSON.stringify(page), { status: 200 });
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    let insertedRows: Record<string, unknown>[] = [];
    let stockRows: Record<string, unknown>[] = [];
    let productRows: Record<string, unknown>[] = [];
    const transaction = {
        any: async () => {
            insertedRows = [
                { sku: "SKU-A" },
                { sku: "SKU-B" },
                { sku: "SKU-C" },
            ];
            return insertedRows;
        },
        none: async () => {},
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;
    const pgp = {
        helpers: {
            insert: (rows: Record<string, unknown>[], _columns: unknown, table: string) => {
                if (table === "products") {
                    productRows = rows;
                } else {
                    stockRows = rows;
                }
                return `INSERT ${table}`;
            },
        },
    } as unknown as IMain;

    assert.deepEqual(await importProduct(db, pgp), { fetched: 3, inserted: 3, skipped: 0 });
    assert.deepEqual(requestUrls.map((url) => url.searchParams.get("skip")), ["0", "2"]);
    assert.deepEqual(requestUrls.map((url) => url.searchParams.get("limit")), ["100", "100"]);
    assert.equal(insertedRows.length, 3);
    assert.equal(productRows.length, 3);
    assert.deepEqual(productRows.map((row) => row.sku), ["SKU-A", "SKU-B", "SKU-C"]);
    assert.equal(productRows[0].title, "A duplicate");
    assert.equal(productRows[0].image, "a.png");
    assert.deepEqual(stockRows, [
        { sku: "SKU-A", qty: 4 },
        { sku: "SKU-C", qty: 5 },
    ]);
});

test("importProduct reports external API errors and skips stock insertion when nothing was inserted", async (t) => {
    const originalFetch = globalThis.fetch;
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    globalThis.fetch = async () => new Response("unavailable", { status: 503 });
    const failingDb = {} as IDatabase<unknown>;
    const pgp = { helpers: { insert: () => "INSERT" } } as unknown as IMain;
    await assert.rejects(importProduct(failingDb, pgp), {
        statusCode: 502,
        message: "Failed to fetch products from DummyJSON",
    });

    globalThis.fetch = async () => new Response(JSON.stringify({
        products: [{ id: 1, sku: "SKU-A", title: "A", price: 10, images: ["a.png"], stock: 5 }],
        total: 1,
    }), { status: 200 });
    let stockInsertCalled = false;
    const transaction = {
        any: async () => [],
        none: async () => {
            stockInsertCalled = true;
        },
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    assert.deepEqual(await importProduct(db, pgp), { fetched: 1, inserted: 0, skipped: 1 });
    assert.equal(stockInsertCalled, false);
});

test("createProduct inserts nullable description and returns the created record", async () => {
    const expectedProduct = {
        id: 2,
        sku: "SKU-2",
        title: "New product",
        price: 9,
        image: "image.png",
        description: null,
        stock: 0,
    };
    let query = "";
    const db = {
        one: async (sql: string) => {
            query = sql;
            return expectedProduct;
        },
    } as unknown as IDatabase<unknown>;
    const pgp = {
        helpers: { insert: () => "INSERT INTO products" },
    } as unknown as IMain;

    assert.deepEqual(await createProduct(db, pgp, {
        sku: "SKU-2",
        title: "New product",
        price: 9,
        image: "image.png",
    }), expectedProduct);
    assert.match(query, /RETURNING id/);
});

test("updateProduct returns updated products and distinguishes missing records", async () => {
    const updatedProduct = {
        id: 1,
        sku: "SKU-1",
        title: "Updated",
        price: 13,
        image: null,
        description: null,
        stock: 2,
    };
    let query = "";
    const pgp = {
        helpers: {
            update: () => "UPDATE products SET title = $1",
        },
    } as unknown as IMain;
    const foundDb = {
        oneOrNone: async (sql: string) => {
            query = sql;
            return updatedProduct;
        },
    } as unknown as IDatabase<unknown>;
    assert.deepEqual(await updateProduct(foundDb, pgp, "SKU-1", {
        title: "Updated",
        price: 13,
        image: null,
    }), updatedProduct);
    assert.match(query, /, updated_at = now\(\) WHERE sku = \$1/);

    const missingDb = {
        oneOrNone: async () => null,
    } as unknown as IDatabase<unknown>;
    await assert.rejects(updateProduct(missingDb, pgp, "missing", {
        title: "Updated",
        price: 13,
        image: null,
    }), {
        statusCode: 404,
        message: "Product not found",
    });
});

test("updateProduct rejects an empty update without querying the database", async () => {
    const db = {
        oneOrNone: async () => {
            assert.fail("database should not be queried");
        },
    } as unknown as IDatabase<unknown>;

    await assert.rejects(
        updateProduct(
            db,
            {} as IMain,
            "SKU-1",
            {} as UpdateProductBody,
        ),
        { statusCode: 400, message: "No fields to update" },
    );
});

test("deleteProduct succeeds for an existing product and rejects missing products", async () => {
    const existingDb = {
        result: async () => ({ rowCount: 1 }),
    } as unknown as IDatabase<unknown>;
    assert.equal(await deleteProduct(existingDb, "SKU-1"), undefined);

    const missingDb = {
        result: async () => ({ rowCount: 0 }),
    } as unknown as IDatabase<unknown>;
    await assert.rejects(deleteProduct(missingDb, "missing"), {
        statusCode: 404,
        message: "Product not found",
    });
});
