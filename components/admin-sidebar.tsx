"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, UserCircle, Calendar, Trophy, BarChart3, AlertCircle, Table } from "lucide-react"

const menuItems = [
  {
    title: "Tổng quan",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Quản lý đội bóng",
    href: "/teams",
    icon: Users,
  },
  {
    title: "Quản lý cầu thủ",
    href: "/players",
    icon: UserCircle,
  },
  {
    title: "Lịch thi đấu",
    href: "/matches",
    icon: Calendar,
  },
  {
    title: "Bảng xếp hạng",
    href: "/rankings",
    icon: Trophy,
  },
  {
    title: "Quản lý bảng",
    href: "/groups",
    icon: Table,
  },
  {
    title: "Thống kê",
    href: "/statistics",
    icon: BarChart3,
  },
  {
    title: "Thẻ phạt",
    href: "/cards",
    icon: AlertCircle,
  },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-screen w-64 flex-col border-r border-border bg-sidebar">
      <div className="flex h-16 items-center border-b border-sidebar-border px-6">
        <h1 className="text-xl font-bold text-sidebar-foreground">Quản lý giải đấu</h1>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.title}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent px-3 py-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground">
            A
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-sidebar-foreground">Admin</p>
            <p className="text-xs text-muted-foreground">admin@tournament.vn</p>
          </div>
        </div>
      </div>
    </div>
  )
}
