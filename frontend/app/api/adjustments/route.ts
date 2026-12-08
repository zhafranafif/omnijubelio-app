import { api } from "@/lib/api";
import { forwardApiRequest } from "@/lib/forward-api";
import type {
  Adjustment,
  CreateAdjustmentInput,
  PaginatedResponse,
} from "@/lib/api-types";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const query = new URLSearchParams({
    page: searchParams.get("page") ?? "1",
    limit: searchParams.get("limit") ?? "10",
  });

  return forwardApiRequest(() =>
    api.get<PaginatedResponse<Adjustment>>(`/api/adjustment/?${query}`, {
      cache: "no-store",
    }),
  );
}

export async function POST(request: Request) {
  const adjustment = (await request.json()) as CreateAdjustmentInput;

  return forwardApiRequest(
    () =>
      api.post<{ message: string }>("/api/adjustment/create", adjustment),
    201,
  );
}
