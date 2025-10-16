"use client"

import { Suspense, ComponentType, lazy } from "react"
import { LoadingSpinner } from "./LoadingSpinner"

interface LazyWrapperProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function LazyWrapper({ children, fallback }: LazyWrapperProps) {
  return (
    <Suspense fallback={fallback || <LoadingSpinner size="lg" text="Đang tải..." />}>
      {children}
    </Suspense>
  )
}

// Higher-order component for lazy loading
export function withLazyLoading<P extends object>(
  Component: ComponentType<P>,
  fallback?: React.ReactNode
) {
  const LazyComponent = lazy(() => Promise.resolve({ default: Component }))
  
  return function WrappedComponent(props: P) {
    return (
      <LazyWrapper fallback={fallback}>
        <LazyComponent {...props} />
      </LazyWrapper>
    )
  }
}

// Pre-configured lazy components
export const LazyGroupsPage = lazy(() => import("@/app/groups/page"))
export const LazyTeamsPage = lazy(() => import("@/app/teams/page"))
export const LazyMatchesPage = lazy(() => import("@/app/matches/page"))
export const LazyPlayersPage = lazy(() => import("@/app/players/page"))
export const LazyRankingsPage = lazy(() => import("@/app/rankings/page"))
