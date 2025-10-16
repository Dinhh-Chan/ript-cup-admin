"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Trophy, Users, Target } from "lucide-react"

interface ActivityItem {
  id: string
  type: "match" | "ranking" | "player" | "team"
  title: string
  description: string
  timestamp: string
  status?: string
}

interface RecentActivityProps {
  activities?: ActivityItem[]
  className?: string
}

export function RecentActivity({ activities, className }: RecentActivityProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "match":
        return <Target className="h-4 w-4" />
      case "ranking":
        return <Trophy className="h-4 w-4" />
      case "player":
        return <Users className="h-4 w-4" />
      case "team":
        return <Users className="h-4 w-4" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status?: string) => {
    if (!status) return null
    
    const statusConfig = {
      completed: { variant: "default" as const, color: "bg-green-500" },
      in_progress: { variant: "secondary" as const, color: "bg-blue-500" },
      upcoming: { variant: "outline" as const, color: "bg-yellow-500" },
      cancelled: { variant: "destructive" as const, color: "bg-red-500" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.upcoming

    return (
      <Badge variant={config.variant} className="text-xs">
        {status}
      </Badge>
    )
  }

  // Use provided activities or show empty state
  const displayActivities = activities || []

  // If no activities provided, show empty state
  if (displayActivities.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Hoạt động gần đây
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có hoạt động nào</h3>
            <p className="text-muted-foreground">Hoạt động sẽ được hiển thị ở đây khi có dữ liệu.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Hoạt động gần đây
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayActivities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-1">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    {activity.title}
                  </p>
                  {getStatusBadge(activity.status)}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {activity.description}
                </p>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {activity.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
