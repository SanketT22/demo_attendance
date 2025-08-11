"use server"

import { setSession, deleteSession } from "@/lib/auth"
import { redirect } from "next/navigation"

// Hardcoded credentials for demonstration purposes.
// In a real application, fetch these from a secure database or environment variables.
const ADMIN_USERNAME = "admin"
const ADMIN_PASSWORD = "password123"

export async function login(prevState: any, formData: FormData) {
  const username = formData.get("username") as string
  const password = formData.get("password") as string

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    await setSession(username) // Set a session for the logged-in user
    return { success: true }
  } else {
    return { success: false, error: "Invalid username or password." }
  }
}

export async function logout() {
  await deleteSession()
  redirect("/login")
}
