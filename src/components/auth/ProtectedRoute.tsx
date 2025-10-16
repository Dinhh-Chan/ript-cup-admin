"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/src/hooks/useAuth"

interface ProtectedRouteProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  redirectTo?: string
}

export function ProtectedRoute({ 
  children, 
  fallback = <div>Đang kiểm tra quyền truy cập...</div>,
  redirectTo = "/login"
}: ProtectedRouteProps) {
  const { user, token } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!token || !user) {
      router.push(redirectTo)
    }
  }, [token, user, router, redirectTo])

  if (!token || !user) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

export function AdminRoute({ children, fallback, redirectTo = "/unauthorized" }: ProtectedRouteProps) {
  const { user } = useAuth()
  
  if (!user || user.role !== "admin") {
    return <>{fallback || <div>Bạn không có quyền truy cập trang này.</div>}</>
  }

  return <>{children}</>
}
