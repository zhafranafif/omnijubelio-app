import { FastifyInstance } from "fastify";
import { AdjustmentParams, AdjustmentParamsSchema, AdjustmentResponse, CreateAdjustmentBody, CreateAdjustmentBodySchema, GetAllAdjustmentsQuery, GetAllAdjustmentsQuerySchema, GetAllAdjustmentsResponse, UpdateAdjustmentBody, UpdateAdjustmentBodySchema } from "./adjustment.schema.js";
import { createAdjustment, deleteAdjustment, getAllAdjustments, updateAdjustment } from "./adjustment.controller.js";



export default async function adjustmentRoute(fastify: FastifyInstance) {
    fastify.addHook("onRequest", fastify.authenticate);
    
    fastify.get<{ Querystring: GetAllAdjustmentsQuery }>("/", {
        schema: {
            querystring: GetAllAdjustmentsQuerySchema,
            response: { 200: GetAllAdjustmentsResponse }
        },
    }, getAllAdjustments);

    fastify.post<{Body: CreateAdjustmentBody}>("/create", {
        schema: {
            body: CreateAdjustmentBodySchema,
            response: { 201: AdjustmentResponse }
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