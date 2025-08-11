import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const SESSION_COOKIE_NAME = "admin_session"

export async function setSession(userId: string) {
  cookies().set(SESSION_COOKIE_NAME, userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: "/",
  })
}

export async function getSession() {
  return cookies().get(SESSION_COOKIE_NAME)?.value
}

export async function deleteSession() {
  cookies().delete(SESSION_COOKIE_NAME)
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) {
    redirect("/login")
  }
}
