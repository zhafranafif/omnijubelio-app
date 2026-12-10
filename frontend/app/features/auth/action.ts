"use server";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { clearSession, setSession } from "@/lib/session";

export type FormState = { error?: string } | undefined;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email)) return { error: "Please enter a valid email address" };
  if (password.length < 6 || password.length > 20) {
    return { error: "Password must be between 6 and 20 characters" };
  }

  let token: string;
  try {
    const res = await apiFetch<{ token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    });
    token = res.token;
  } catch (e) {
    return { error: (e as Error).message };
  }
  await setSession(token);
  redirect("/products"); 
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (name.length < 1 || name.length > 50) {
    return { error: "Name must be max 50 characters" };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Please enter a valid email address" };
  }
  if (password.length < 6 || password.length > 20) {
    return { error: "Password must be between 6 and 20 characters" };
  }
  if (password !== confirmPassword) {
    return { error: "Passwords do not match" };
  }
  try {
    await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect("/login?registered=1");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}