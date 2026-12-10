import assert from "node:assert/strict";
import { test } from "node:test";
import Fastify from "fastify";
import type { IDatabase, IMain } from "pg-promise";
import authPlugin from "../src/plugin/auth.js";
import { createDatabasePlugin } from "../src/plugin/database.js";

test("auth plugin accepts a valid token and rejects a missing token", async (t) => {
    const app = Fastify();
    await app.register(authPlugin, { secret: "unit-test-secret" });
    app.get("/protected", { preHandler: app.authenticate }, async (request) => ({
        user: request.user,
    }));

    t.after(() => app.close());

    const token = app.jwt.sign({
        sub: "7",
        name: "Test User",
        email: "user@example.com",
    });
    const authorized = await app.inject({
        method: "GET",
        url: "/protected",
        headers: { authorization: `Bearer ${token}` },
    });
    const unauthorized = await app.inject({ method: "GET", url: "/protected" });

    assert.equal(authorized.statusCode, 200);
    const body = authorized.json();
    assert.equal(body.user.sub, "7");
    assert.equal(body.user.name, "Test User");
    assert.equal(body.user.email, "user@example.com");
    assert.equal(unauthorized.statusCode, 401);
    assert.deepEqual(unauthorized.json(), { statusCode: 401, error: "Unauthorized", message: "Unauthorized" });
});

test("database plugin decorates Fastify with a mock database and closes the mock pool", async (t) => {
    let connectionClosed = 0;
    let poolClosed = 0;
    let receivedConnectionString: string | undefined;
    const originalDatabaseUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = "mock-connection";
    t.after(() => {
        if (originalDatabaseUrl === undefined) {
            delete process.env.DATABASE_URL;
        } else {
            process.env.DATABASE_URL = originalDatabaseUrl;
        }
    });
    const mockDatabase = {
        connect: async () => ({
            done: () => {
                connectionClosed += 1;
            },
        }),
    } as unknown as IDatabase<unknown>;
    const mockPgp = Object.assign((options: { connectionString?: string }) => {
        receivedConnectionString = options.connectionString;
        return mockDatabase;
    }, {
        end: () => {
            poolClosed += 1;
        },
    }) as unknown as IMain;
    const app = Fastify();
    await app.register(createDatabasePlugin(mockPgp));
    await app.ready();

    assert.equal(app.db, mockDatabase);
    assert.equal(app.pgp, mockPgp);
    assert.equal(receivedConnectionString, "mock-connection");
    assert.equal(connectionClosed, 1);
    await app.close();
    assert.equal(poolClosed, 1);
});

test("database plugin rejects duplicate database registration without creating a connection", async () => {
    let factoryCalled = false;
    const mockPgp = Object.assign(() => {
        factoryCalled = true;
        throw new Error("database factory should not be called");
    }, { end: () => {} }) as unknown as IMain;
    const app = Fastify();
    app.decorate("db", {} as IDatabase<unknown>);
    app.register(createDatabasePlugin(mockPgp));

    await assert.rejects(async () => {
        await app.ready();
    }, /Database plugin has already been registered/);
    assert.equal(factoryCalled, false);
});

test("database plugin reports a mocked connection failure", async () => {
    const mockDatabase = {
        connect: async () => {
            throw new Error("mock connection failed");
        },
    } as unknown as IDatabase<unknown>;
    const mockPgp = Object.assign(() => mockDatabase, { end: () => {} }) as unknown as IMain;
    const app = Fastify({ logger: false });
    app.register(createDatabasePlugin(mockPgp), { connectionString: "mock-connection" });

    await assert.rejects(
        async () => {
            await app.ready();
        },
        /Failed to connect to the database\. Please check your connection settings/,
    );
});
