"use client"

import { PageHeader } from "@/components/page-header"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { StatsCard } from "@/src/components/dashboard/StatsCard"
import { StatsChart } from "@/src/components/dashboard/StatsChart"
import { RecentActivity } from "@/src/components/dashboard/RecentActivity"
import { useMatchStats, useGroupStats, usePlayerStats, useTeamStats, useRankingStats, useMatchesToday } from "@/src/hooks/useApi"
import { Users, UserCircle, Calendar, Trophy, Target, TrendingUp, Award, Activity } from "lucide-react"

export default function DashboardPage() {
  // Fetch statistics data
  const { data: matchStats, isLoading: matchStatsLoading, error: matchStatsError } = useMatchStats()
  const { data: groupStats, isLoading: groupStatsLoading, error: groupStatsError } = useGroupStats()
  const { data: playerStats, isLoading: playerStatsLoading, error: playerStatsError } = usePlayerStats()
  const { data: teamStats, isLoading: teamStatsLoading, error: teamStatsError } = useTeamStats()
  const { data: rankingStats, isLoading: rankingStatsLoading, error: rankingStatsError } = useRankingStats()
  const { data: todayMatches, isLoading: todayMatchesLoading } = useMatchesToday()

  const isLoading = matchStatsLoading || groupStatsLoading || playerStatsLoading || teamStatsLoading || rankingStatsLoading
  const hasError = matchStatsError || groupStatsError || playerStatsError || teamStatsError || rankingStatsError

  // Calculate total statistics
  const totalTeams = teamStats?.data?.total_teams || 0
  const totalPlayers = playerStats?.data?.total_players || 0
  const totalMatches = matchStats?.data?.total_matches || 0
  const totalGroups = groupStats?.data?.total_groups || 0
  const totalGoals = matchStats?.data?.total_goals || 0
  const completedMatches = matchStats?.data?.by_status?.find(s => s.status === "completed")?.count || 0

  // Prepare stats data
  const stats = [
    {
      title: "Tổng số đội",
      value: totalTeams,
      icon: Users,
      description: "Đội bóng tham gia",
    },
    {
      title: "Tổng cầu thủ",
      value: totalPlayers,
      icon: UserCircle,
      description: "Cầu thủ đã đăng ký",
    },
    {
      title: "Trận đấu",
      value: totalMatches,
      icon: Calendar,
      description: "Tổng số trận đấu",
    },
    {
      title: "Đã hoàn thành",
      value: completedMatches,
      icon: Trophy,
      description: "Trận đã kết thúc",
    },
    {
      title: "Bảng đấu",
      value: totalGroups,
      icon: Award,
      description: "Số bảng thi đấu",
    },
    {
      title: "Tổng bàn thắng",
      value: totalGoals,
      icon: Target,
      description: "Bàn thắng ghi được",
    },
  ]

  // Prepare chart data
  const matchStatusData = matchStats?.data?.by_status?.map(item => ({
    label: item.status === "completed" ? "Hoàn thành" : 
           item.status === "in_progress" ? "Đang diễn ra" :
           item.status === "upcoming" ? "Sắp diễn ra" : "Đã hủy",
    value: item.count
  })) || []

  const teamTypeData = teamStats?.data?.by_type?.map(item => ({
    label: item.type === "LECTURER" ? "Giảng viên" :
           item.type === "CLASS" ? "Lớp học" : "Khách mời",
    value: item.count
  })) || []

  const playerPositionData = playerStats?.data?.by_position?.map(item => ({
    label: item.position === "starter" ? "Chính thức" : "Dự bị",
    value: item.count
  })) || []

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Tổng quan" description="Thống kê tổng quan về giải đấu bóng đá RIPT CUP" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải thống kê..." />
        </div>
      </div>
    )
  }

  // Error state
  if (hasError) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Tổng quan" description="Thống kê tổng quan về giải đấu bóng đá RIPT CUP" />
        <div className="flex-1 p-8">
          <div className="text-center">
            <p className="text-destructive mb-4">Có lỗi khi tải thống kê. Vui lòng thử lại sau.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PageHeader title="Tổng quan" description="Thống kê tổng quan về giải đấu bóng đá 7 người" />
      <div className="flex-1 space-y-6 p-8">
        {/* Main Statistics Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {stats.map((stat) => (
            <ErrorBoundary key={stat.title}>
              <StatsCard {...stat} />
            </ErrorBoundary>
          ))}
        </div>

        {/* Charts and Analytics */}
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          <ErrorBoundary>
            <StatsChart
              title="Trạng thái trận đấu"
              data={matchStatusData}
              type="pie"
            />
          </ErrorBoundary>

          <ErrorBoundary>
            <StatsChart
              title="Phân loại đội bóng"
              data={teamTypeData}
              type="bar"
            />
          </ErrorBoundary>

          <ErrorBoundary>
            <StatsChart
              title="Vị trí cầu thủ"
              data={playerPositionData}
              type="list"
            />
          </ErrorBoundary>
        </div>

        {/* Quick Stats and Insights */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ErrorBoundary>
              <RecentActivity />
            </ErrorBoundary>
          </div>
          
          <div className="space-y-6">
            {/* Quick Stats */}
            <ErrorBoundary>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-primary" />
                    <span className="font-medium">Tỷ lệ hoàn thành</span>
                  </div>
                  <span className="text-2xl font-bold text-primary">
                    {totalMatches > 0 ? Math.round((completedMatches / totalMatches) * 100) : 0}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <span className="font-medium">TB bàn/trận</span>
                  </div>
                  <span className="text-2xl font-bold text-green-600">
                    {totalMatches > 0 ? (totalGoals / totalMatches).toFixed(1) : 0}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center space-x-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">TB cầu thủ/đội</span>
                  </div>
                  <span className="text-2xl font-bold text-blue-600">
                    {totalTeams > 0 ? Math.round(totalPlayers / totalTeams) : 0}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center space-x-2">
                    <Trophy className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium">Điểm TB/bảng</span>
                  </div>
                  <span className="text-2xl font-bold text-yellow-600">
                    {rankingStats?.data?.total_rankings > 0 ? 
                      Math.round((rankingStats.data.total_points / rankingStats.data.total_rankings)) : 0}
                  </span>
                </div>
              </div>
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  )
}
