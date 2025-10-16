"use client"

import { PageHeader } from "@/components/page-header"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { StatsCard } from "@/src/components/dashboard/StatsCard"
import { StatsChart } from "@/src/components/dashboard/StatsChart"
import { useMatchStats, useGroupStats, usePlayerStats, useTeamStats, useRankingStats } from "@/src/hooks/useApi"
import { 
  Users, 
  UserCircle, 
  Calendar, 
  Trophy, 
  Target, 
  TrendingUp, 
  Award, 
  Activity,
  BarChart3,
  PieChart,
  TrendingDown
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function StatisticsPage() {
  // Fetch all statistics data
  const { data: matchStats, isLoading: matchStatsLoading, error: matchStatsError } = useMatchStats()
  const { data: groupStats, isLoading: groupStatsLoading, error: groupStatsError } = useGroupStats()
  const { data: playerStats, isLoading: playerStatsLoading, error: playerStatsError } = usePlayerStats()
  const { data: teamStats, isLoading: teamStatsLoading, error: teamStatsError } = useTeamStats()
  const { data: rankingStats, isLoading: rankingStatsLoading, error: rankingStatsError } = useRankingStats()

  const isLoading = matchStatsLoading || groupStatsLoading || playerStatsLoading || teamStatsLoading || rankingStatsLoading
  const hasError = matchStatsError || groupStatsError || playerStatsError || teamStatsError || rankingStatsError

  // Calculate comprehensive statistics
  const totalTeams = teamStats?.data?.total_teams || 0
  const totalPlayers = playerStats?.data?.total_players || 0
  const totalMatches = matchStats?.data?.total_matches || 0
  const totalGroups = groupStats?.data?.total_groups || 0
  const totalGoals = matchStats?.data?.total_goals || 0
  const totalRankings = rankingStats?.data?.total_rankings || 0
  const totalPoints = rankingStats?.data?.total_points || 0
  
  const completedMatches = matchStats?.data?.by_status?.find(s => s.status === "completed")?.count || 0
  const inProgressMatches = matchStats?.data?.by_status?.find(s => s.status === "in_progress")?.count || 0
  const upcomingMatches = matchStats?.data?.by_status?.find(s => s.status === "upcoming")?.count || 0
  const cancelledMatches = matchStats?.data?.by_status?.find(s => s.status === "cancelled")?.count || 0

  const groupsWithMatches = groupStats?.data?.groups_with_matches || 0
  const groupsWithRankings = groupStats?.data?.groups_with_rankings || 0

  // Prepare comprehensive stats cards
  const overviewStats = [
    {
      title: "Tổng số đội",
      value: totalTeams,
      icon: Users,
      description: "Đội bóng tham gia RIPT CUP",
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
    {
      title: "Tổng điểm",
      value: totalPoints,
      icon: Trophy,
      description: "Điểm số tích lũy",
    },
  ]

  const matchStatsCards = [
    {
      title: "Đã hoàn thành",
      value: completedMatches,
      icon: Trophy,
      description: "Trận đã kết thúc",
      className: "border-green-200 bg-green-50"
    },
    {
      title: "Đang diễn ra",
      value: inProgressMatches,
      icon: Activity,
      description: "Trận đang thi đấu",
      className: "border-blue-200 bg-blue-50"
    },
    {
      title: "Sắp diễn ra",
      value: upcomingMatches,
      icon: Calendar,
      description: "Trận sắp thi đấu",
      className: "border-yellow-200 bg-yellow-50"
    },
    {
      title: "Đã hủy",
      value: cancelledMatches,
      icon: TrendingDown,
      description: "Trận bị hủy",
      className: "border-red-200 bg-red-50"
    },
  ]

  // Prepare chart data
  const matchStatusData = matchStats?.data?.by_status?.map(item => ({
    label: item.status === "completed" ? "Hoàn thành" : 
           item.status === "in_progress" ? "Đang diễn ra" :
           item.status === "upcoming" ? "Sắp diễn ra" : "Đã hủy",
    value: item.count,
    color: item.status === "completed" ? "bg-green-500" :
           item.status === "in_progress" ? "bg-blue-500" :
           item.status === "upcoming" ? "bg-yellow-500" : "bg-red-500"
  })) || []

  const teamTypeData = teamStats?.data?.by_type?.map(item => ({
    label: item.type === "LECTURER" ? "Giảng viên" :
           item.type === "CLASS" ? "Lớp học" : "Khách mời",
    value: item.count,
    color: item.type === "LECTURER" ? "bg-orange-500" :
           item.type === "CLASS" ? "bg-purple-500" : "bg-gray-500"
  })) || []

  const playerPositionData = playerStats?.data?.by_position?.map(item => ({
    label: item.position === "starter" ? "Chính thức" : "Dự bị",
    value: item.count,
    color: item.position === "starter" ? "bg-green-500" : "bg-blue-500"
  })) || []

  const matchStageData = matchStats?.data?.by_stage?.map(item => ({
    label: item.stage,
    value: item.count,
    color: "bg-indigo-500"
  })) || []

  const groupActivityData = [
    {
      label: "Có trận đấu",
      value: groupsWithMatches,
      color: "bg-green-500"
    },
    {
      label: "Có bảng xếp hạng",
      value: groupsWithRankings,
      color: "bg-blue-500"
    },
    {
      label: "Chưa hoạt động",
      value: totalGroups - groupsWithMatches,
      color: "bg-gray-400"
    }
  ]

  // Calculate advanced metrics
  const completionRate = totalMatches > 0 ? Math.round((completedMatches / totalMatches) * 100) : 0
  const avgGoalsPerMatch = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(1) : 0
  const avgPlayersPerTeam = totalTeams > 0 ? Math.round(totalPlayers / totalTeams) : 0
  const avgPointsPerRanking = totalRankings > 0 ? Math.round(totalPoints / totalRankings) : 0

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Thống kê" description="Thống kê chi tiết về giải đấu bóng đá RIPT CUP" />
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
        <PageHeader title="Thống kê" description="Thống kê chi tiết về giải đấu bóng đá RIPT CUP" />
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
      <PageHeader title="Thống kê" description="Thống kê chi tiết về giải đấu bóng đá RIPT CUP" />
      <div className="flex-1 space-y-8 p-8">
        {/* Overview Statistics */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            Tổng quan
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {overviewStats.map((stat) => (
              <ErrorBoundary key={stat.title}>
                <StatsCard {...stat} />
              </ErrorBoundary>
            ))}
          </div>
        </div>

        {/* Match Status Statistics */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Calendar className="h-6 w-6" />
            Trạng thái trận đấu
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {matchStatsCards.map((stat) => (
              <ErrorBoundary key={stat.title}>
                <StatsCard {...stat} />
              </ErrorBoundary>
            ))}
          </div>
        </div>

        {/* Charts Section */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <PieChart className="h-6 w-6" />
            Biểu đồ phân tích
          </h2>
          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            <ErrorBoundary>
              <StatsChart
                title="Phân bố trạng thái trận đấu"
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

            <ErrorBoundary>
              <StatsChart
                title="Giai đoạn trận đấu"
                data={matchStageData}
                type="bar"
              />
            </ErrorBoundary>

            <ErrorBoundary>
              <StatsChart
                title="Hoạt động bảng đấu"
                data={groupActivityData}
                type="pie"
              />
            </ErrorBoundary>
          </div>
        </div>

        {/* Advanced Metrics */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="h-6 w-6" />
            Chỉ số nâng cao
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tỷ lệ hoàn thành</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{completionRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {completedMatches}/{totalMatches} trận đã hoàn thành
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Trung bình bàn/trận</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{avgGoalsPerMatch}</div>
                <p className="text-xs text-muted-foreground">
                  {totalGoals} bàn thắng trong {totalMatches} trận
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Trung bình cầu thủ/đội</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{avgPlayersPerTeam}</div>
                <p className="text-xs text-muted-foreground">
                  {totalPlayers} cầu thủ trong {totalTeams} đội
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Trung bình điểm/bảng</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{avgPointsPerRanking}</div>
                <p className="text-xs text-muted-foreground">
                  {totalPoints} điểm trong {totalRankings} bảng xếp hạng
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Summary Cards */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Tóm tắt giải đấu</h2>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Thành phần tham gia
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Đội bóng</span>
                  <Badge variant="outline">{totalTeams}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Cầu thủ</span>
                  <Badge variant="outline">{totalPlayers}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Bảng đấu</span>
                  <Badge variant="outline">{totalGroups}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Tiến độ giải đấu
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Tổng trận đấu</span>
                  <Badge variant="outline">{totalMatches}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Đã hoàn thành</span>
                  <Badge variant="default">{completedMatches}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Tỷ lệ hoàn thành</span>
                  <Badge variant="secondary">{completionRate}%</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Thống kê bàn thắng
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Tổng bàn thắng</span>
                  <Badge variant="outline">{totalGoals}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Trung bình/trận</span>
                  <Badge variant="outline">{avgGoalsPerMatch}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Tổng điểm</span>
                  <Badge variant="outline">{totalPoints}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
