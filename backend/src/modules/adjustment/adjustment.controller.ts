import { FastifyReply, FastifyRequest } from "fastify";
import { AdjustmentParams, CreateAdjustmentBody, GetAllAdjustmentsQuery, UpdateAdjustmentBody } from "./adjustment.schema.js";
import * as adjustmentService from "./adjustment.service.js";



export async function getAllAdjustments(
    request: FastifyRequest<{ Querystring: GetAllAdjustmentsQuery }>,
    reply: FastifyReply
) {
    const { page, limit } = request.query;
    const result = await adjustmentService.getAllAdjustments(request.server.db, page, limit);
    reply.code(200).send({ message: "Adjustments fetched successfully.", ...result });
}

export async function createAdjustment(
    request: FastifyRequest<{ Body: CreateAdjustmentBody }>,
    reply: FastifyReply
) {
    const { sku, qty } = request.body

    await adjustmentService.createAdjustment(request.server.db, sku, qty)

    reply.code(201).send({ message: "Adjustment created successfully."})

}

export async function updateAdjustment(
    request: FastifyRequest<{ Params: AdjustmentParams, Body: UpdateAdjustmentBody }>,
    reply: FastifyReply
) {
    const { qty } = request.body
    const { id, sku } = request.params

    await adjustmentService.updateAdjustment(request.server.db, sku, id, qty)

    reply.code(200).send({ message: "Adjustment updated successfully."})
}

export async function deleteAdjustment(
    request: FastifyRequest<{ Params: AdjustmentParams }>,
    reply: FastifyReply
) {
    const { id, sku } = request.params

    await adjustmentService.deleteAdjustment(request.server.db, id, sku)
    
    reply.code(200).send({ message: "Adjustment deleted."})
}