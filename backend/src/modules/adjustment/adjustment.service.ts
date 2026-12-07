import { IDatabase, IMain, ITask } from "pg-promise";
import { httpError } from "../../utils/http-error.js";

export interface Adjustment {
    id: number;
    sku: string;
    qty: number;
    created_at?: string;
    updated_at?: string;
}


type Tx = ITask<unknown>;

const lockProduct = async (t: Tx, sku: string) => {
    const row = await t.oneOrNone("SELECT sku FROM products WHERE sku = $1 FOR UPDATE", [sku]);
    if (!row) throw httpError(404, "Product not found!");
}

const currentStock = (t: Tx, sku: string) => {
    return t.one(
        "SELECT COALESCE(SUM(qty), 0)::int AS stock from adjustment_transactions WHERE sku = $1",
        [sku],
        (r) => r.stock as number
    )
}

const assertNotNegative = (stock: number) => {
    if (stock < 0) throw httpError(409, "Insufficient stock: stock cannot go below 0!")
}

const lockAndGetAdjustment = async (t: Tx, sku: string, id: number) => {
    await lockProduct(t, sku)
    const current = await t.oneOrNone<{ qty: number}>(
        "SELECT qty FROM adjustment_transactions WHERE id = $1 AND sku = $2",
        [sku, id]
    )
    if (!current) throw httpError(404, "Adjustment not found for this product!")
    return current;
}


export const getAllAdjustments = async (db: IDatabase<unknown>, limit: number, offset: number) => {
    return db.any<Adjustment>(
        "SELECT id, sku, qty, created_at, updated_at " +
        "FROM adjustment_transactions " +
        "ORDER BY id " +
        "LIMIT $1 OFFSET $2",
        [limit, offset]
    );
};

export const getAdjustmentDetail = async (db: IDatabase<unknown>, sku: string) => {
    return db.oneOrNone<Adjustment>(
        "SELECT id, sku, qty, created_at, updated_at " +
        "FROM adjustment_transactions " +
        "WHERE sku = $1",
        [sku]
    );
};

const withAmount = `
    SELECT a.id, a.sku, a.qty, (p.price * a.qty)::float8 AS amount, a.created_at
    FROM adjustment_transactions a JOIN products p ON p.sku = a.sku
`

export const createAdjustment = async (db: IDatabase<unknown>, sku: string, qty: number) => {
    db.tx(async (t) => {
        await lockProduct(t, sku)
        assertNotNegative((await currentStock(t, sku)) + qty)
        const { id } = await t.one(
            "INSERT INTO adjustment_transactions (sku, qty) VALUES ($1, $2)",
            [sku, qty]
        );
        return t.one(`${withAmount} WHERE a.id = $1`, [id])
    })
}

export const updateAdjustment= async (db: IDatabase<unknown>, sku: string, id: number, qty: number) => {
    db.tx(async (t) => {
        const current = await lockAndGetAdjustment(t, sku, id)
        assertNotNegative((await currentStock(t, sku) - current.qty + qty))
        await t.none("UPDATE adjustment_transactions SET qty = $1 WHERE id = $2", [qty, id]);
        return t.one(`${withAmount} WHERE a.id = $1`, [id])
    })
}

export const deleteAdjustment = async (db: IDatabase<unknown>, id: number, sku: string) => {
    db.tx(async (t) => {
        const current = await lockAndGetAdjustment(t, sku, id)
        assertNotNegative((await currentStock(t, sku)) - current.qty)
        await t.none("DELETE from adjustment_transactions WHERE id = $1", [id])
    })
}