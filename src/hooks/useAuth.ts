"use client"

import { useAuthContext } from "@/src/contexts/AuthContext"

export function useAuth() {
  return useAuthContext()
}



