"use client"

import { useState, useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { RankingForm } from "@/src/components/forms/RankingForm"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PlusCircle, Trophy, TrendingUp, Target, Filter, MoreVertical, Edit, Trash2 } from "lucide-react"
import { useRankings, useGroups, useTeams, useRankingStats } from "@/src/hooks/useApi"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { toast } from "react-toastify"

// Định nghĩa kiểu dữ liệu cho API response
interface ApiRanking {
  id: number
  group_id: number
  team_id: number
  points: number
  goals_for: number
  goals_against: number
  goal_difference: number
  matches_played: number
  created_at: string
  updated_at: string
}

interface ApiResponse {
  http_code: number
  success: boolean
  message: string
  metadata: {
    page: number
    page_size: number
    total: number
  }
  data: ApiRanking[]
}

interface DisplayRanking extends ApiRanking {
  team_name?: string
  team_type?: string
  group_name?: string
  position?: number
}

export default function RankingsPage() {
  const [selectedGroup, setSelectedGroup] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRanking, setEditingRanking] = useState<DisplayRanking | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [rankingToDelete, setRankingToDelete] = useState<DisplayRanking | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch data
  const { data: rankingsResponse, isLoading, error, refetch } = useRankings()
  const { data: groupsResponse } = useGroups()
  const { data: teamsResponse } = useTeams()
  const { data: statsResponse } = useRankingStats()

  const groups = groupsResponse?.data || []
  const teams = teamsResponse?.data || []

  // Chuyển đổi dữ liệu API thành format hiển thị
  const displayRankings: DisplayRanking[] = (rankingsResponse?.data || []).map((ranking: ApiRanking) => {
    const team = teams.find(t => t.id === ranking.team_id)
    const group = groups.find(g => g.id === ranking.group_id)
    
    return {
      ...ranking,
      team_name: team?.name || `Team ${ranking.team_id}`,
      team_type: team?.type || "unknown",
      group_name: group?.name || `Group ${ranking.group_id}`,
    }
  })

  // Filter rankings by group
  const filteredRankings = selectedGroup === "all" 
    ? displayRankings 
    : displayRankings.filter(ranking => ranking.group_id.toString() === selectedGroup)

  // Group rankings by group and sort by points, goal difference, goals for
  const groupedRankings = useMemo(() => {
    const grouped = filteredRankings.reduce((acc, ranking) => {
      const groupName = ranking.group_name || `Group ${ranking.group_id}`
      if (!acc[groupName]) {
        acc[groupName] = []
      }
      acc[groupName].push(ranking)
      return acc
    }, {} as Record<string, DisplayRanking[]>)

    // Sort each group by ranking criteria
    Object.keys(grouped).forEach(groupName => {
      grouped[groupName].sort((a, b) => {
        // Sort by points (desc), then goal difference (desc), then goals for (desc)
        if (b.points !== a.points) return b.points - a.points
        if (b.goal_difference !== a.goal_difference) return b.goal_difference - a.goal_difference
        return b.goals_for - a.goals_for
      })

      // Assign positions
      grouped[groupName].forEach((ranking, index) => {
        ranking.position = index + 1
      })
    })

    return grouped
  }, [filteredRankings])

  const handleFormSuccess = () => {
    setIsDialogOpen(false)
    setEditingRanking(null)
    refetch()
  }

  const handleEditRanking = (ranking: DisplayRanking) => {
    setEditingRanking(ranking)
    setIsDialogOpen(true)
  }

  // Handle single ranking delete
  const handleDeleteRanking = (ranking: DisplayRanking) => {
    setRankingToDelete(ranking)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteRanking = async () => {
    if (!rankingToDelete) return

    setIsDeleting(true)
    try {
      const response = await fetch(`https://live-code-be.ript.vn/api/v1/rankings/${rankingToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to delete ranking')
      }

      setDeleteDialogOpen(false)
      setRankingToDelete(null)
      refetch()
      toast.success("Xóa bảng xếp hạng thành công!")
    } catch (error) {
      console.error("Failed to delete ranking:", error)
      toast.error("Có lỗi khi xóa bảng xếp hạng")
    } finally {
      setIsDeleting(false)
    }
  }

  // Hiển thị loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Bảng xếp hạng" description="Xem và quản lý bảng xếp hạng các đội bóng" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải bảng xếp hạng..." />
        </div>
      </div>
    )
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Bảng xếp hạng" description="Xem và quản lý bảng xếp hạng các đội bóng" />
        <div className="flex-1 p-8">
          <div className="text-center">
            <p className="text-destructive mb-4">Có lỗi khi tải dữ liệu: {error.message}</p>
            <Button onClick={() => refetch()}>Thử lại</Button>
          </div>
        </div>
      </div>
    )
  }

  // Statistics
  const totalTeams = displayRankings.length
  const totalMatches = displayRankings.reduce((sum, r) => sum + r.matches_played, 0)
  const totalGoals = displayRankings.reduce((sum, r) => sum + r.goals_for, 0)
  const avgGoalsPerMatch = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : 0

  return (
    <div className="flex min-h-screen flex-col">
      <PageHeader
        title="Bảng xếp hạng"
        description="Xem và quản lý bảng xếp hạng các đội bóng RIPT CUP theo bảng đấu"
        action={
          <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Thêm bảng xếp hạng
          </Button>
        }
      />

      <div className="flex-1 space-y-6 p-8">
        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng đội bóng</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTeams}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng trận đấu</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMatches}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng bàn thắng</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalGoals}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">TB bàn/trận</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgGoalsPerMatch}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Lọc theo bảng đấu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả bảng</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id.toString()}>
                    Bảng {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {displayRankings.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có bảng xếp hạng nào</h3>
            <p className="text-muted-foreground mb-4">Hãy thêm bảng xếp hạng đầu tiên để bắt đầu theo dõi.</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Thêm bảng xếp hạng đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedRankings).map(([groupName, rankings]) => (
              <Card key={groupName}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Bảng {groupName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">Vị trí</TableHead>
                        <TableHead>Đội bóng</TableHead>
                        <TableHead className="text-center">Trận</TableHead>
                        <TableHead className="text-center">Điểm</TableHead>
                        <TableHead className="text-center">Thắng</TableHead>
                        <TableHead className="text-center">Thua</TableHead>
                        <TableHead className="text-center">HS</TableHead>
                        <TableHead className="w-12"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rankings.map((ranking) => (
                        <TableRow key={ranking.id}>
                          <TableCell>
                            <div className="flex items-center justify-center">
                              {ranking.position === 1 && (
                                <Trophy className="h-4 w-4 text-yellow-500 mr-1" />
                              )}
                              <span className={`font-bold ${ranking.position === 1 ? 'text-yellow-600' : ranking.position <= 3 ? 'text-primary' : ''}`}>
                                {ranking.position}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{ranking.team_name}</div>
                              <Badge variant="secondary" className="text-xs">
                                {ranking.team_type === "class" ? "Lớp" : ranking.team_type === "lecturer" ? "Giảng viên" : "Khách"}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-mono">{ranking.matches_played}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-bold text-primary">{ranking.points}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-green-600 font-medium">{ranking.goals_for}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-red-600 font-medium">{ranking.goals_against}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`font-mono ${ranking.goal_difference > 0 ? 'text-green-600' : ranking.goal_difference < 0 ? 'text-red-600' : 'text-muted-foreground'}`}>
                              {ranking.goal_difference > 0 ? '+' : ''}{ranking.goal_difference}
                            </span>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditRanking(ranking)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteRanking(ranking)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Xóa
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Ranking Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingRanking ? "Chỉnh sửa bảng xếp hạng" : "Thêm bảng xếp hạng mới"}
            </DialogTitle>
            <DialogDescription>
              {editingRanking 
                ? "Cập nhật thông tin bảng xếp hạng." 
                : "Nhập thông tin bảng xếp hạng mới để thêm vào hệ thống."
              }
            </DialogDescription>
          </DialogHeader>
          <ErrorBoundary>
            <RankingForm 
              onSuccess={handleFormSuccess} 
              onCancel={() => {
                setIsDialogOpen(false)
                setEditingRanking(null)
              }}
              editingRanking={editingRanking}
            />
          </ErrorBoundary>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa bảng xếp hạng"
        description={`Bạn có chắc chắn muốn xóa bảng xếp hạng của ${rankingToDelete?.team_name}? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={confirmDeleteRanking}
        isLoading={isDeleting}
        variant="destructive"
      />
    </div>
  )
}