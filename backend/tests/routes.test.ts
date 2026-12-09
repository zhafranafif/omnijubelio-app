import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import Fastify from "fastify";
import type { IDatabase, IMain, ITask } from "pg-promise";
import adjustmentRoute from "../src/modules/adjustment/adjustment.route.js";
import authenticationRoute from "../src/modules/auth/auth.route.js";
import productRoute from "../src/modules/product/product.route.js";
import authPlugin from "../src/plugin/auth.js";

const product = {
    id: 1,
    sku: "SKU-1",
    title: "Test product",
    price: 12.5,
    image: "https://example.com/image.png",
    description: "A test product",
    stock: 5,
};

const makeApp = async (db: IDatabase<unknown>, pgp?: IMain) => {
    const app = Fastify();
    app.decorate("db", db);
    if (pgp) app.decorate("pgp", pgp);
    app.decorate("authenticate", async () => {});
    await app.register(productRoute, { prefix: "/products" });
    await app.register(adjustmentRoute, { prefix: "/adjustments" });
    return app;
};

test("product routes validate requests and return controller results", async (t) => {
    const transaction = {
        any: async () => [{ sku: "SKU-1" }],
        none: async () => {},
    } as unknown as ITask<unknown>;
    const db = {
        one: async (query: string) => query.includes("COUNT(*)") ? { total: "1" } : product,
        any: async () => [product],
        oneOrNone: async (_query: string, values: string[]) =>
            values?.[0] === "missing" ? null : product,
        result: async () => ({ rowCount: 1 }),
        tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;
    const pgp = {
        helpers: {
            insert: () => "INSERT",
            update: () => "UPDATE",
        },
    } as unknown as IMain;
    const app = await makeApp(db, pgp);
    t.after(() => app.close());

    const list = await app.inject({ method: "GET", url: "/products/" });
    assert.equal(list.statusCode, 200);
    assert.equal(list.json().page, 1);
    assert.equal(list.json().limit, 8);

    const found = await app.inject({ method: "GET", url: "/products/SKU-1" });
    assert.equal(found.statusCode, 200);
    assert.equal(found.json().data.sku, "SKU-1");

    const missing = await app.inject({ method: "GET", url: "/products/missing" });
    assert.equal(missing.statusCode, 404);

    const created = await app.inject({
        method: "POST",
        url: "/products/create",
        payload: { sku: "SKU-1", title: "Test product", price: 12.5, image: "image.png" },
    });
    assert.equal(created.statusCode, 201);

    const updated = await app.inject({
        method: "PUT",
        url: "/products/SKU-1",
        payload: { title: "Updated", price: 15, image: null, description: null },
    });
    assert.equal(updated.statusCode, 200);

    const deleted = await app.inject({ method: "DELETE", url: "/products/SKU-1" });
    assert.equal(deleted.statusCode, 200);

    const invalid = await app.inject({
        method: "POST",
        url: "/products/create",
        payload: { sku: "SKU-1", title: "Test product", price: "invalid", image: "image.png" },
    });
    assert.equal(invalid.statusCode, 400);
});

test("product import route forwards external import results", async (t) => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({
        products: [{
            id: 1,
            sku: "SKU-1",
            title: "Imported",
            price: 8,
            images: ["image.png"],
            stock: 2,
            description: "Imported product",
        }],
        total: 1,
    }), { status: 200, headers: { "content-type": "application/json" } });

    const transaction = {
        any: async () => [{ sku: "SKU-1" }],
        none: async () => {},
    } as unknown as ITask<unknown>;
    const db = {
        tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;
    const pgp = { helpers: { insert: () => "INSERT" } } as unknown as IMain;
    const app = await makeApp(db, pgp);
    t.after(async () => {
        globalThis.fetch = originalFetch;
        await app.close();
    });

    const response = await app.inject({ method: "POST", url: "/products/import" });
    assert.equal(response.statusCode, 201);
    assert.deepEqual(response.json().data, { fetched: 1, inserted: 1, skipped: 0 });
});

test("adjustment routes validate requests and return controller results", async (t) => {
    const transaction = {
        oneOrNone: async (query: string) =>
            query.includes("FOR UPDATE") ? { sku: "SKU-1" } : { qty: 1 },
        one: async (query: string, _values: unknown[], map?: (row: { stock: number }) => number) => {
            if (query.includes("SUM(qty)")) return map ? map({ stock: 5 }) : { stock: 5 };
            if (query.includes("INSERT INTO")) return { id: 9 };
            return { id: 9, sku: "SKU-1", qty: 1, amount: 12.5, created_at: "2026-01-01T00:00:00Z" };
        },
        any: async () => {},
        none: async () => {},
    } as unknown as ITask<unknown>;
    const db = {
        one: async () => ({ total: "1" }),
        any: async () => [{
            id: 9,
            sku: "SKU-1",
            qty: 1,
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
            amount: 12.5,
        }],
        tx: async <T>(callback: (tx: ITask<unknown>) => Promise<T>) => callback(transaction),
    } as unknown as IDatabase<unknown>;
    const app = await makeApp(db);
    t.after(() => app.close());

    const list = await app.inject({ method: "GET", url: "/adjustments/" });
    assert.equal(list.statusCode, 200);
    assert.equal(list.json().data[0].id, 9);

    const created = await app.inject({
        method: "POST",
        url: "/adjustments/create",
        payload: { sku: "SKU-1", qty: 1 },
    });
    assert.equal(created.statusCode, 201);

    const updated = await app.inject({
        method: "PATCH",
        url: "/adjustments/SKU-1/9",
        payload: { qty: 2 },
    });
    assert.equal(updated.statusCode, 200);

    const deleted = await app.inject({ method: "DELETE", url: "/adjustments/SKU-1/9" });
    assert.equal(deleted.statusCode, 200);

    const invalid = await app.inject({
        method: "PATCH",
        url: "/adjustments/SKU-1/0",
        payload: { qty: 1.5 },
    });
    assert.equal(invalid.statusCode, 400);

    const zeroQuantity = await app.inject({
        method: "POST",
        url: "/adjustments/create",
        payload: { sku: "SKU-1", qty: 0 },
    });
    assert.equal(zeroQuantity.statusCode, 400);
});

test("authentication routes register users, issue tokens, and validate request bodies", async (t) => {
    const password = "test-password";
    const passwordHash = await bcrypt.hash(password, 4);
    const db = {
        oneOrNone: async () => ({
            id: 2,
            name: "Test User",
            email: "user@example.com",
            password_hash: passwordHash,
        }),
        one: async () => ({ id: 3, name: "New User", email: "new@example.com" }),
    } as unknown as IDatabase<unknown>;
    const app = Fastify();
    app.decorate("db", db);
    await app.register(authPlugin, { secret: "unit-test-secret" });
    await app.register(authenticationRoute, { prefix: "/auth" });
    t.after(() => app.close());

    const login = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: "user@example.com", password },
    });
    assert.equal(login.statusCode, 200);
    assert.equal(typeof login.json().token, "string");

    const register = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { name: "New User", email: "new@example.com", password },
    });
    assert.equal(register.statusCode, 201);
    assert.equal(register.json().id, 3);

    const invalid = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: "not-an-email", password: "short" },
    });
    assert.equal(invalid.statusCode, 400);
});
