import type React from "react"
import type { Metadata } from "next/config"
import { Inter } from "next/font/google"
import { Roboto_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Providers } from "@/components/providers"
import "./globals.css"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Suspense } from "react"

const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-geist-sans" })
const robotoMono = Roboto_Mono({ subsets: ["latin", "vietnamese"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  title: "Quản lý giải đấu bóng đá",
  description: "Hệ thống quản lý giải đấu bóng đá 7 người",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi">
      <body className={`font-sans ${inter.variable} ${robotoMono.variable}`}>
        <Providers>
          <Suspense fallback={<div>Loading...</div>}>
            <div className="flex">
              <AdminSidebar />
              <main className="flex-1">{children}</main>
            </div>
          </Suspense>
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
