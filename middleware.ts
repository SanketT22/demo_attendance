import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getSession } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const session = await getSession()
  const { pathname } = request.nextUrl

  // Define protected routes
  const protectedRoutes = ["/"] // Only dashboard is protected for now

  // If the user is trying to access a protected route and is not authenticated
  if (protectedRoutes.includes(pathname) && !session) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // If the user is authenticated and tries to access the login page, redirect to dashboard
  if (pathname === "/login" && session) {
    const url = request.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/", "/login"], // Apply middleware to these paths
}
