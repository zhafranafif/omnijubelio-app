import { cache } from "react";
import { getToken } from "./session";
import { verifySessionToken, type SessionPayload } from "./auth";

export const verifySession = cache(async (): Promise<SessionPayload | null> => {
  const token = await getToken();
  return verifySessionToken(token);
});

export const getCurrentUser = cache(async () => {
  const session = await verifySession();
  if (!session) return null;

  return {
    id: session.sub,
    name: session.name,
    email: session.email,
  };
});

