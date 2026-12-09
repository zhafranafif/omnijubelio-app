import assert from "node:assert/strict";
import { test } from "node:test";
import { FormatRegistry } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import {
    AdjustmentParamsSchema,
    AdjustmentResponse,
    CreateAdjustmentBodySchema,
    GetAllAdjustmentsQuerySchema,
    GetAllAdjustmentsResponse,
    UpdateAdjustmentBodySchema,
} from "../src/modules/adjustment/adjustment.schema.js";
import {
    LoginBodySchema,
    LoginResponse,
    MessageResponseSchema as AuthMessageResponseSchema,
    RegisterBodySchema,
    RegisterResponse,
} from "../src/modules/auth/auth.schema.js";
import {
    CreateProductBodySchema,
    CreateProductResponse,
    GetAllProductsQuerySchema,
    GetAllProductsResponse,
    GetProductBySkuParamsSchema,
    GetProductBySkuResponse,
    ImportProductResponse,
    MessageResponseSchema as ProductMessageResponseSchema,
    ProductDataSchema,
    UpdateProductBodySchema,
} from "../src/modules/product/product.schema.js";

FormatRegistry.Set("email", (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
FormatRegistry.Set("date-time", (value) => !Number.isNaN(Date.parse(value)));

test("authentication schemas accept valid payloads and reject invalid payloads", () => {
    assert.equal(Value.Check(LoginBodySchema, { email: "user@example.com", password: "password" }), true);
    assert.equal(Value.Check(LoginBodySchema, { email: "bad", password: "short" }), false);
    assert.equal(Value.Check(RegisterBodySchema, {
        name: "Test User",
        email: "user@example.com",
        password: "password",
    }), true);
    assert.equal(Value.Check(RegisterBodySchema, {
        name: " ",
        email: "bad",
        password: "short",
    }), false);
    assert.equal(Value.Check(LoginResponse, { message: "ok", token: "jwt" }), true);
    assert.equal(Value.Check(RegisterResponse, { id: 1, email: "user@example.com", name: "User" }), true);
    assert.equal(Value.Check(AuthMessageResponseSchema, { message: "error" }), true);
});

test("product schemas accept valid data and reject invalid query/body shapes", () => {
    const product = {
        id: 1,
        sku: "SKU-1",
        title: "Product",
        price: 10,
        image: null,
        description: null,
        stock: 0,
    };
    assert.equal(Value.Check(ProductDataSchema, product), true);
    assert.equal(Value.Check(GetAllProductsQuerySchema, { page: 1, limit: 8 }), true);
    assert.equal(Value.Check(GetAllProductsQuerySchema, { page: 0, limit: 8 }), false);
    assert.equal(Value.Check(GetProductBySkuParamsSchema, { sku: "SKU-1" }), true);
    assert.equal(Value.Check(CreateProductBodySchema, {
        sku: "SKU-1",
        title: "Product",
        price: 10,
        image: "image.png",
    }), true);
    assert.equal(Value.Check(CreateProductBodySchema, {
        sku: "SKU-1",
        title: "Product",
        price: "10",
        image: "image.png",
    }), false);
    assert.equal(Value.Check(UpdateProductBodySchema, {
        title: "Product",
        price: 10,
        image: null,
        description: null,
    }), true);
    assert.equal(Value.Check(GetAllProductsResponse, {
        message: "ok",
        data: [product],
        page: 1,
        limit: 8,
        total: 1,
        totalPages: 1,
    }), true);
    assert.equal(Value.Check(GetProductBySkuResponse, { message: "ok", data: product }), true);
    assert.equal(Value.Check(CreateProductResponse, { message: "ok", data: product }), true);
    assert.equal(Value.Check(ImportProductResponse, {
        message: "ok",
        data: { fetched: 1, inserted: 1, skipped: 0 },
    }), true);
    assert.equal(Value.Check(ProductMessageResponseSchema, { message: "error" }), true);
});

test("adjustment schemas validate query, body, params, and response data", () => {
    const adjustment = {
        id: 1,
        sku: "SKU-1",
        qty: 2,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
        amount: 20,
    };
    assert.equal(Value.Check(GetAllAdjustmentsQuerySchema, { page: 1, limit: 10 }), true);
    assert.equal(Value.Check(GetAllAdjustmentsQuerySchema, { page: 1, limit: 0 }), false);
    assert.equal(Value.Check(CreateAdjustmentBodySchema, { sku: "SKU-1", qty: 2 }), true);
    assert.equal(Value.Check(CreateAdjustmentBodySchema, { sku: "SKU-1", qty: 2.5 }), false);
    assert.equal(Value.Check(CreateAdjustmentBodySchema, { sku: "SKU-1", qty: 0 }), false);
    assert.equal(Value.Check(UpdateAdjustmentBodySchema, { qty: -1 }), true);
    assert.equal(Value.Check(UpdateAdjustmentBodySchema, { qty: 0 }), false);
    assert.equal(Value.Check(AdjustmentParamsSchema, { sku: "SKU-1", id: 1 }), true);
    assert.equal(Value.Check(AdjustmentParamsSchema, { sku: "", id: 0 }), false);
    assert.equal(Value.Check(GetAllAdjustmentsResponse, {
        message: "ok",
        data: [adjustment],
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
    }), true);
    assert.equal(Value.Check(AdjustmentResponse, { message: "ok" }), true);
});
