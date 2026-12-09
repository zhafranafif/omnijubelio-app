import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import type { IDatabase } from "pg-promise";
import { login, register } from "../src/modules/auth/auth.service.js";

const password = "correct-password";
const passwordHash = await bcrypt.hash(password, 4);
const user = {
    id: 7,
    email: "user@example.com",
    name: "Test User",
    password_hash: passwordHash,
};

test("login returns the user's public identity for valid credentials", async () => {
    const db = {
        oneOrNone: async () => user,
    } as unknown as IDatabase<unknown>;

    assert.deepEqual(await login(db, password, user.email), {
        sub: "7",
        name: user.name,
        email: user.email,
    });
});

test("login rejects unknown users and incorrect passwords", async (t) => {
    const missingUserDb = {
        oneOrNone: async () => null,
    } as unknown as IDatabase<unknown>;
    const existingUserDb = {
        oneOrNone: async () => user,
    } as unknown as IDatabase<unknown>;

    await t.test("unknown email", async () => {
        await assert.rejects(login(missingUserDb, password, user.email), {
            statusCode: 401,
            message: "Invalid username or password",
        });
    });
    await t.test("incorrect password", async () => {
        await assert.rejects(login(existingUserDb, "incorrect-password", user.email), {
            statusCode: 401,
            message: "Invalid username or password",
        });
    });
});

test("register stores a password hash and returns the public user", async () => {
    let insertedPasswordHash = "";
    const registeredUser = { id: 8, email: user.email, name: user.name };
    const db = {
        one: async (_query: string, values: [string, string, string]) => {
            insertedPasswordHash = values[2];
            return registeredUser;
        },
    } as unknown as IDatabase<unknown>;

    assert.deepEqual(await register(db, password, user.email, user.name), registeredUser);
    assert.notEqual(insertedPasswordHash, password);
    assert.equal(await bcrypt.compare(password, insertedPasswordHash), true);
});
