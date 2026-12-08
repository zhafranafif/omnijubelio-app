import { api } from "@/lib/api";
import { forwardApiRequest } from "@/lib/forward-api";
import type {
  ApiEnvelope,
  CreateProductInput,
  PaginatedResponse,
  Product,
} from "@/lib/api-types";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const query = new URLSearchParams({
    page: searchParams.get("page") ?? "1",
    limit: searchParams.get("limit") ?? "8",
  });

  return forwardApiRequest(() =>
    api.get<PaginatedResponse<Product>>(`/api/product/?${query}`, {
      cache: "no-store",
    }),
  );
}

export async function POST(request: Request) {
  const product = (await request.json()) as CreateProductInput;

  return forwardApiRequest(
    () => api.post<ApiEnvelope<Product>>("/api/product/create", product),
    201,
  );
}
