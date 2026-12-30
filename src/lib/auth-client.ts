"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_URL || "http://localhost:5000/api/auth";

export const authClient = createAuthClient({
  baseURL: AUTH_URL,
  plugins: [jwtClient()],
});

export async function getAuthToken(): Promise<string | null> {
  try {
    const result = await authClient.token();
    if (result?.data?.token) return result.data.token;
    return null;
  } catch {
    return null;
  }
}

export async function signOutAndReload() {
  try {
    await authClient.signOut();
  } finally {
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }
}
