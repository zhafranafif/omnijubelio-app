import { ApiError } from "@/lib/api";

export async function forwardApiRequest<T>(
  request: () => Promise<T>,
  successStatus = 200,
): Promise<Response> {
  try {
    return Response.json(await request(), { status: successStatus });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json(
        { message: error.message },
        { status: error.status },
      );
    }

    throw error;
  }
}
