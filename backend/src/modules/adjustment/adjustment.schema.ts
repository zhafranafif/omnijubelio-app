import { Type, type Static } from "@sinclair/typebox";



export const GetAllAdjustmentsQuerySchema = Type.Object({
    limit: Type.Integer({ minimum: 1, default: 10 }),
    offset: Type.Integer({ minimum: 0, default: 0 })
}, { additionalProperties: false });

export type GetAllAdjustmentsQuery = Static<typeof GetAllAdjustmentsQuerySchema>;

export const GetAllAdjustmentsResponse = Type.Object({
    message: Type.String(),
    data: Type.Array(Type.Object({
        id: Type.Integer(),
        sku: Type.String(),
        qty: Type.Integer(),
        created_at: Type.String({ format: "date-time" }),
        updated_at: Type.String({ format: "date-time" })
    }))
});

export const GetAdjustmentDetailParamsSchema = Type.Object({
    sku: Type.String()
}, { additionalProperties: false });

export type GetAdjustmentDetailParams = Static<typeof GetAdjustmentDetailParamsSchema>;

export const GetAdjustmentDetailResponse = Type.Object({
    message: Type.String(),
    data: Type.Object({
        id: Type.Integer(),
        sku: Type.String(),
        qty: Type.Integer(),
        created_at: Type.String({ format: "date-time" }),
        updated_at: Type.String({ format: "date-time" })
    })
});

export const CreateAdjustmentBodySchema = Type.Object({
    sku: Type.String(),
    qty: Type.Integer()
}, {additionalProperties: false})

export type CreateAdjustmentBody = Static<typeof CreateAdjustmentBodySchema>

export const AdjustmentResponse = Type.Object({
    message: Type.String(),
})

export const UpdateAdjustmentBodySchema = Type.Object({
    qty: Type.Integer()
}, {additionalProperties: false})

export type UpdateAdjustmentBody = Static<typeof UpdateAdjustmentBodySchema>

export const AdjustmentParamsSchema = Type.Object({
  sku: Type.String({ minLength: 1 }),
  id: Type.Integer({ minimum: 1 }),
});

export type AdjustmentParams = Static<typeof AdjustmentParamsSchema>

