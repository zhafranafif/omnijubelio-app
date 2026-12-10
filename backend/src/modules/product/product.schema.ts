import { Type, type Static } from "@sinclair/typebox";

export const ProductDataSchema = Type.Object({
    id: Type.Integer(),
    sku: Type.String(),
    title: Type.String(),
    price: Type.Number(),
    image: Type.Union([Type.String(), Type.Null()]),
    description: Type.Union([Type.String(), Type.Null()]),
    stock: Type.Integer()
});

export const GetAllProductsQuerySchema = Type.Object({
    page: Type.Integer({ minimum: 1, default: 1 }),
    limit: Type.Integer({ minimum: 1, default: 8 }),
}, { additionalProperties: false });

export type GetAllProductsQuery = Static<typeof GetAllProductsQuerySchema>;

export const GetProductBySkuParamsSchema = Type.Object({
    sku: Type.String()
}, { additionalProperties: false });

export type GetProductBySkuParams = Static<typeof GetProductBySkuParamsSchema>;

export const CreateProductBodySchema = Type.Object({
    sku: Type.String(),
    title: Type.String(),
    price: Type.Number(),
    image: Type.String(),
    description: Type.Optional(Type.String())
}, { additionalProperties: false });

export type CreateProductBody = Static<typeof CreateProductBodySchema>;

export const UpdateProductBodySchema = Type.Object({
    title: Type.String(),
    price: Type.Number(),
    image: Type.Union([Type.String(), Type.Null()]),
    description: Type.Optional(Type.Union([Type.String(), Type.Null()]))
}, { additionalProperties: false });

export type UpdateProductBody = Static<typeof UpdateProductBodySchema>;

export const MessageResponseSchema = Type.Object({
    message: Type.String()
});

export const ImportProductResponse = Type.Object({
    message: Type.String(),
    data: Type.Object({
        fetched: Type.Integer(),
        inserted: Type.Integer(),
        skipped: Type.Integer()
    })
});

export const GetAllProductsResponse = Type.Object({
    message: Type.String(),
    data: Type.Array(ProductDataSchema),
    page: Type.Integer(),
    limit: Type.Integer(),
    total: Type.Integer(),
    totalPages: Type.Integer()
});

export const GetProductBySkuResponse = Type.Object({
    message: Type.String(),
    data: ProductDataSchema
});

export const CreateProductResponse = Type.Object({
    message: Type.String(),
    data: ProductDataSchema
});
