import { FastifyReply, FastifyRequest } from "fastify";
import { AdjustmentParams, CreateAdjustmentBody, GetAdjustmentDetailParams, GetAllAdjustmentsQuery, UpdateAdjustmentBody } from "./adjustment.schema.js";
import * as adjustmentService from "./adjustment.service.js";



export async function getAllAdjustments(
    request: FastifyRequest<{ Querystring: GetAllAdjustmentsQuery }>,
    reply: FastifyReply
) {
    const { limit, offset } = request.query;
    const adjustments = await adjustmentService.getAllAdjustments(request.server.db, limit, offset);
    reply.code(200).send({ message: "Adjustments fetched successfully.", data: adjustments });
}

export async function getAdjustmentDetail(
    request: FastifyRequest<{ Params: GetAdjustmentDetailParams }>,
    reply: FastifyReply
) {
    const { sku } = request.params;
    const adjustment = await adjustmentService.getAdjustmentDetail(request.server.db, sku);
    if (!adjustment) {
        reply.code(404).send({ message: "Adjustment not found." });
        return;
    }
    reply.code(200).send({ message: "Adjustment detail fetched successfully.", data: adjustment });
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