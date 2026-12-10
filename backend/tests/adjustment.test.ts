import assert from "node:assert/strict";
import { test } from "node:test";
import type { IDatabase, ITask } from "pg-promise";
import {
    createAdjustment,
    deleteAdjustment,
    getAllAdjustments,
    updateAdjustment,
} from "../src/modules/adjustment/adjustment.service.js";

test("getAllAdjustments returns the requested page with pagination metadata", async () => {
    let query = "";
    const adjustment = {
        id: 1,
        sku: "SKU-1",
        qty: 2,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        amount: 20,
    };
    const db = {
        one: async () => ({ total: "11" }),
        any: async (sql: string, values: number[]) => {
            query = sql;
            assert.deepEqual(values, [5, 5]);
            return [adjustment];
        },
    } as unknown as IDatabase<unknown>;

    assert.deepEqual(await getAllAdjustments(db, 2, 5), {
        data: [adjustment],
        page: 2,
        limit: 5,
        total: 11,
        totalPages: 3,
    });
    assert.match(query, /ORDER BY a\.created_at DESC, a\.id DESC/);
});

test("createAdjustment inserts a transaction when the product exists and stock stays nonnegative", async () => {
    let insertedValues: unknown[] = [];
    const transaction = {
        oneOrNone: async () => ({ sku: "SKU-1" }),
        one: async (query: string, values: unknown[], map?: (row: { stock: number }) => number) => {
            if (query.includes("SUM(qty)")) {
                return map ? map({ stock: 4 }) : { stock: 4 };
            }
            if (query.includes("INSERT INTO adjustment_transactions")) {
                insertedValues = values;
                return { id: 10 };
            }
            return { id: 10, sku: "SKU-1", qty: 2, amount: 20 };
        },
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (t: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    const result = await createAdjustment(db, "SKU-1", -2);

    assert.deepEqual(insertedValues, ["SKU-1", -2]);
    assert.deepEqual(result, { id: 10, sku: "SKU-1", qty: 2, amount: 20 });
});

test("createAdjustment rejects a transaction that would make stock negative", async () => {
    let inserted = false;
    const transaction = {
        oneOrNone: async () => ({ sku: "SKU-1" }),
        one: async (_query: string, _values: unknown[], map?: (row: { stock: number }) => number) =>
            map ? map({ stock: 1 }) : { id: 10 },
        none: async () => {
            inserted = true;
        },
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (t: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    await assert.rejects(createAdjustment(db, "SKU-1", -2), {
        statusCode: 409,
        message: "Insufficient stock: stock cannot go below 0!",
    });
    assert.equal(inserted, false);
});

test("concurrent adjustments cannot spend the same remaining stock twice", async () => {
    let stock = 5;
    let insertedCount = 0;
    let lockQueue = Promise.resolve();

    const acquireProductLock = async () => {
        let release!: () => void;
        const previous = lockQueue;
        lockQueue = new Promise<void>((resolve) => {
            release = resolve;
        });
        await previous;
        return release;
    };

    const db = {
        tx: async <T>(callback: (transaction: ITask<unknown>) => Promise<T>) => {
            let releaseLock: (() => void) | undefined;
            const transaction = {
                oneOrNone: async (query: string) => {
                    if (query.includes("FOR UPDATE")) {
                        releaseLock = await acquireProductLock();
                    }
                    return { sku: "SKU-1" };
                },
                one: async (
                    query: string,
                    values: unknown[],
                    map?: (row: { stock: number }) => number,
                ) => {
                    if (query.includes("SUM(qty)")) {
                        const checkedStock = stock;
                        await new Promise<void>((resolve) => setImmediate(resolve));
                        return map ? map({ stock: checkedStock }) : { stock: checkedStock };
                    }
                    if (query.includes("INSERT INTO adjustment_transactions")) {
                        const qty = values[1];
                        if (typeof qty !== "number") {
                            throw new TypeError("Expected the adjustment quantity to be numeric.");
                        }
                        stock += qty;
                        insertedCount += 1;
                        return { id: insertedCount };
                    }
                    return { id: insertedCount, sku: "SKU-1", qty: -5, amount: 0 };
                },
            } as unknown as ITask<unknown>;

            try {
                return await callback(transaction);
            } finally {
                releaseLock?.();
            }
        },
    } as unknown as IDatabase<unknown>;

    const results = await Promise.allSettled([
        createAdjustment(db, "SKU-1", -5),
        createAdjustment(db, "SKU-1", -5),
    ]);

    assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
    const rejected = results.find((result) => result.status === "rejected");
    assert.ok(rejected && rejected.status === "rejected");
    assert.equal(rejected.reason.statusCode, 409);
    assert.equal(stock, 0);
    assert.equal(insertedCount, 1);
});

test("createAdjustment rejects when the product does not exist", async () => {
    const transaction = {
        oneOrNone: async () => null,
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (t: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    await assert.rejects(createAdjustment(db, "missing", 1), {
        statusCode: 404,
        message: "Product not found!",
    });
});

test("updateAdjustment updates an existing adjustment", async () => {
    const calls: unknown[][] = [];
    let updateQuery = "";
    const transaction = {
        oneOrNone: async (query: string) =>
            query.includes("FOR UPDATE") ? { sku: "SKU-1" } : { qty: 2 },
        one: async (query: string, values: unknown[], map?: (row: { stock: number }) => number) => {
            if (query.includes("SUM(qty)")) return map ? map({ stock: 5 }) : { stock: 5 };
            return { id: 10, sku: "SKU-1", qty: 1, amount: 10 };
        },
        none: async (query: string, values: unknown[]) => {
            updateQuery = query;
            calls.push(values);
        },
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (t: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    assert.deepEqual(await updateAdjustment(db, "SKU-1", 10, -1), {
        id: 10,
        sku: "SKU-1",
        qty: 1,
        amount: 10,
    });
    assert.deepEqual(calls, [[-1, 10, "SKU-1"]]);
    assert.match(
        updateQuery,
        /SET qty = \$1, updated_at = now\(\) WHERE id = \$2 AND sku = \$3/,
    );
});

test("updateAdjustment rejects missing adjustments and updates that overdraw stock", async () => {
    const productExists = async (lookupResult: { qty: number } | null, stock: number) => {
        const transaction = {
            oneOrNone: async (query: string) =>
                query.includes("FOR UPDATE") ? { sku: "SKU-1" } : lookupResult,
            one: async (_query: string, _values: unknown[], map?: (row: { stock: number }) => number) =>
                map ? map({ stock }) : { id: 10 },
        } as unknown as ITask<unknown>;
        const db = {
            tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
        } as unknown as IDatabase<unknown>;
        return db;
    };
    const missingDb = await productExists(null, 5);
    await assert.rejects(updateAdjustment(missingDb, "SKU-1", 10, 1), {
        statusCode: 404,
        message: "Adjustment not found for this product!",
    });

    const overdrawDb = await productExists({ qty: 2 }, 1);
    await assert.rejects(updateAdjustment(overdrawDb, "SKU-1", 10, -1), {
        statusCode: 409,
        message: "Insufficient stock: stock cannot go below 0!",
    });
});

test("deleteAdjustment deletes an adjustment when remaining stock stays nonnegative", async () => {
    let deletedValues: unknown[] = [];
    const transaction = {
        oneOrNone: async (query: string) =>
            query.includes("FOR UPDATE") ? { sku: "SKU-1" } : { qty: 2 },
        one: async (_query: string, _values: unknown[], map?: (row: { stock: number }) => number) =>
            map ? map({ stock: 5 }) : { id: 10 },
        none: async (_query: string, values: unknown[]) => {
            deletedValues = values;
        },
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (t: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    assert.equal(await deleteAdjustment(db, 10, "SKU-1"), undefined);
    assert.deepEqual(deletedValues, [10, "SKU-1"]);
});

test("deleteAdjustment rejects when the adjustment does not belong to an existing product", async () => {
    const transaction = {
        oneOrNone: async () => null,
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (t: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;

    await assert.rejects(deleteAdjustment(db, 10, "missing"), {
        statusCode: 404,
        message: "Product not found!",
    });
});

test("deleteAdjustment rejects a missing adjustment and preventing a negative stock balance", async () => {
    const makeDb = (adjustment: { qty: number } | null, stock: number) => {
        const transaction = {
            oneOrNone: async (query: string) =>
                query.includes("FOR UPDATE") ? { sku: "SKU-1" } : adjustment,
            one: async (_query: string, _values: unknown[], map?: (row: { stock: number }) => number) =>
                map ? map({ stock }) : { id: 10 },
        } as unknown as ITask<unknown>;
        return {
            tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
        } as unknown as IDatabase<unknown>;
    };

    await assert.rejects(deleteAdjustment(makeDb(null, 5), 10, "SKU-1"), {
        statusCode: 404,
        message: "Adjustment not found for this product!",
    });
    await assert.rejects(deleteAdjustment(makeDb({ qty: 2 }, 1), 10, "SKU-1"), {
        statusCode: 409,
        message: "Insufficient stock: stock cannot go below 0!",
    });
});
