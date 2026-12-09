import { FastifyInstance } from "fastify";
import { createProduct, deleteProduct, getAllProducts, getProductBySku, importProduct, updateProduct } from "./product.controller.js";
import {
    CreateProductBodySchema,
    CreateProductResponse,
    type CreateProductBody,
    type GetAllProductsQuery,
    GetAllProductsQuerySchema,
    GetAllProductsResponse,
    type GetProductBySkuParams,
    GetProductBySkuParamsSchema,
    GetProductBySkuResponse,
    ImportProductResponse,
    MessageResponseSchema,
    UpdateProductBody,
    UpdateProductBodySchema
} from "./product.schema.js";


export default async function productRoute(fastify: FastifyInstance) {
    fastify.addHook("onRequest", fastify.authenticate);

    fastify.post("/import", {
        schema: {
            response: { 201: ImportProductResponse }
        }
    }, importProduct);

    fastify.get<{ Querystring: GetAllProductsQuery }>("/", {
        schema: {
            querystring: GetAllProductsQuerySchema,
            response: { 200: GetAllProductsResponse }
        }
    }, getAllProducts);

    fastify.get<{ Params: GetProductBySkuParams }>("/:sku", {
        schema: {
            params: GetProductBySkuParamsSchema,
            response: {
                200: GetProductBySkuResponse,
                404: MessageResponseSchema
            }
        }
    }, getProductBySku);

    fastify.post<{ Body: CreateProductBody }>("/create", {
        schema: {
            body: CreateProductBodySchema,
            response: { 201: CreateProductResponse }
        }
    }, createProduct);

    fastify.put<{ Params: GetProductBySkuParams, Body: UpdateProductBody }>("/:sku", {
        schema: {
            params: GetProductBySkuParamsSchema,
            body: UpdateProductBodySchema,
            response: { 200: CreateProductResponse }
        }
    }, updateProduct);

    fastify.delete<{ Params: GetProductBySkuParams }>("/:sku", {
        schema: {
            params: GetProductBySkuParamsSchema,
            response: { 200: MessageResponseSchema }
        }
    }, deleteProduct);
}