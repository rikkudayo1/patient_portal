import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUser } from "@/lib/api/mock";
import type { PatientUser } from "@/lib/api/types";

export const SESSION_COOKIE = "patient_session";

export async function setSessionCookie(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function readSessionToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/**
 * The signed-in patient for this request. Redirects when there is none.
 * A cookie whose session no longer exists (e.g. the mock server restarted) goes
 * through /auth/expired, which clears the cookie: a page render can't delete it.
 */
export const getCurrentUser = cache(async (): Promise<PatientUser> => {
  // Session checks compare expiry times, so they must run per request, never at prerender.
  await connection();
  const token = await readSessionToken();
  if (!token) redirect("/login");
  const user = await getSessionUser(token);
  if (!user) redirect("/auth/expired");
  return user;
});
