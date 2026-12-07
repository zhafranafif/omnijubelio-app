import { FastifyInstance } from "fastify";
import { AdjustmentParams, AdjustmentParamsSchema, AdjustmentResponse, CreateAdjustmentBody, CreateAdjustmentBodySchema, GetAdjustmentDetailParams, GetAdjustmentDetailParamsSchema, GetAdjustmentDetailResponse, GetAllAdjustmentsQuery, GetAllAdjustmentsQuerySchema, GetAllAdjustmentsResponse, UpdateAdjustmentBody, UpdateAdjustmentBodySchema } from "./adjustment.schema.js";
import { createAdjustment, deleteAdjustment, getAdjustmentDetail, getAllAdjustments, updateAdjustment } from "./adjustment.controller.js";



export default async function adjustmentRoute(fastify: FastifyInstance) {
    fastify.get<{ Querystring: GetAllAdjustmentsQuery }>("/", {
        schema: {
            querystring: GetAllAdjustmentsQuerySchema,
            response: { 200: GetAllAdjustmentsResponse }
        }
    }, getAllAdjustments);

    fastify.get<{ Params: GetAdjustmentDetailParams }>("/:sku", {
        schema: {
            params: GetAdjustmentDetailParamsSchema,
            response: { 200: GetAdjustmentDetailResponse }
        }
    }, getAdjustmentDetail);

    fastify.post<{Body: CreateAdjustmentBody}>("/create", {
        schema: {
            body: CreateAdjustmentBodySchema,
            response: { 200: AdjustmentResponse }
        }
    }, createAdjustment)

    fastify.patch<{Params: AdjustmentParams, Body: UpdateAdjustmentBody}>("/:sku/:id", {
        schema: {
            params: AdjustmentParamsSchema,
            body: UpdateAdjustmentBodySchema,
            response: {200: AdjustmentResponse}
        }
    }, updateAdjustment)

    fastify.delete<{ Params: AdjustmentParams }>("/:sku/:id", {
        schema: {
            params: AdjustmentParamsSchema,
            response: {200: AdjustmentResponse}
        }
    }, deleteAdjustment)
}