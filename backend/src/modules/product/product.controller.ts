import type { FastifyReply, FastifyRequest } from "fastify";
import * as productService from "./product.service.js";
import type {
    CreateProductBody,
    GetAllProductsQuery,
    GetProductBySkuParams,
    UpdateProductBody
} from "./product.schema.js";

export async function importProduct(request: FastifyRequest, reply: FastifyReply) {
    const products = await productService.importProduct(request.server.db, request.server.pgp);
    reply.code(201).send({ message: "Products imported successfully.", data: products });
}

export async function getAllProducts(
    request: FastifyRequest<{ Querystring: GetAllProductsQuery }>,
    reply: FastifyReply
) {
    const { limit, offset } = request.query;
    const products = await productService.getAllProducts(request.server.db, limit, offset);
    reply.code(200).send({ message: "Products fetched successfully.", data: products });
}

export async function getProductBySku(
    request: FastifyRequest<{ Params: GetProductBySkuParams }>,
    reply: FastifyReply
) {
    const { sku } = request.params;
    const product = await productService.getProductBySku(request.server.db, sku);
    if (!product) {
        reply.code(404).send({ message: "Product not found." });
        return;
    }

    reply.code(200).send({ message: "Product fetched successfully.", data: product });
}

export async function createProduct(
    request: FastifyRequest<{ Body: CreateProductBody }>,
    reply: FastifyReply
) {
    const product = await productService.createProduct(
        request.server.db,
        request.server.pgp,
        request.body
    );
    reply.code(201).send({ message: "Product created successfully.", data: product });
}

export async function updateProduct(
    request: FastifyRequest<{ Params: GetProductBySkuParams, Body: UpdateProductBody }>,
    reply: FastifyReply
) {
    const { sku } = request.params;
    const product = await productService.updateProduct(
        request.server.db,
        request.server.pgp,
        sku,
        request.body
    );
    reply.code(200).send({ message: "Product updated successfully.", data: product });
}

export async function deleteProduct(
    request: FastifyRequest<{ Params: GetProductBySkuParams }>,
    reply: FastifyReply
) {
    const { sku } = request.params;
    await productService.deleteProduct(request.server.db, sku);
    reply.code(200).send({ message: "Product deleted successfully." });
}