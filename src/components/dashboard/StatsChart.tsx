"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface ChartData {
  label: string
  value: number
  color?: string
}

interface StatsChartProps {
  title: string
  data: ChartData[]
  type?: "bar" | "pie" | "list"
  className?: string
}

export function StatsChart({ title, data, type = "list", className }: StatsChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)

  const getBarWidth = (value: number) => {
    if (total === 0) return "0%"
    return `${(value / total) * 100}%`
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-500"
      case "in_progress":
        return "bg-blue-500"
      case "upcoming":
        return "bg-yellow-500"
      case "cancelled":
        return "bg-red-500"
      case "starter":
        return "bg-green-500"
      case "substitute":
        return "bg-blue-500"
      case "class":
        return "bg-purple-500"
      case "lecturer":
        return "bg-orange-500"
      case "guest":
        return "bg-gray-500"
      default:
        return "bg-gray-400"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "lecturer":
        return "bg-orange-500"
      case "class":
        return "bg-purple-500"
      case "guest":
        return "bg-gray-500"
      default:
        return "bg-blue-500"
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {type === "bar" && (
          <div className="space-y-3">
            {data.map((item, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{item.label}</span>
                  <span className="font-medium">{item.value}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      item.color || getStatusColor(item.label)
                    }`}
                    style={{ width: getBarWidth(item.value) }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {type === "pie" && (
          <div className="space-y-2">
            {data.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      item.color || getStatusColor(item.label)
                    }`}
                  />
                  <span className="text-sm">{item.label}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">{item.value}</span>
                  <Badge variant="secondary" className="text-xs">
                    {total > 0 ? `${Math.round((item.value / total) * 100)}%` : "0%"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        {type === "list" && (
          <div className="space-y-2">
            {data.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      item.color || getTypeColor(item.label)
                    }`}
                  />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <Badge variant="outline">{item.value}</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
