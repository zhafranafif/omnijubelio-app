import { api } from "@/lib/api";
import { forwardApiRequest } from "@/lib/forward-api";
import type { ApiEnvelope, Product, UpdateProductInput } from "@/lib/api-types";

type RouteContext = {
  params: Promise<{ sku: string }>;
};

export async function PUT(request: Request, { params }: RouteContext) {
  const { sku } = await params;
  const product = (await request.json()) as UpdateProductInput;

  return forwardApiRequest(() =>
    api.put<ApiEnvelope<Product>>(
      `/api/product/${encodeURIComponent(sku)}`,
      product,
    ),
  );
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { sku } = await params;

  return forwardApiRequest(() =>
    api.delete<{ message: string }>(
      `/api/product/${encodeURIComponent(sku)}`,
    ),
  );
}
