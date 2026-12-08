import { api } from "@/lib/api";
import { forwardApiRequest } from "@/lib/forward-api";
import type { UpdateAdjustmentInput } from "@/lib/api-types";

type RouteContext = {
  params: Promise<{ sku: string; id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const { sku, id } = await params;
  const adjustment = (await request.json()) as UpdateAdjustmentInput;

  return forwardApiRequest(() =>
    api.patch<{ message: string }>(
      `/api/adjustment/${encodeURIComponent(sku)}/${encodeURIComponent(id)}`,
      adjustment,
    ),
  );
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { sku, id } = await params;

  return forwardApiRequest(() =>
    api.delete<{ message: string }>(
      `/api/adjustment/${encodeURIComponent(sku)}/${encodeURIComponent(id)}`,
    ),
  );
}
