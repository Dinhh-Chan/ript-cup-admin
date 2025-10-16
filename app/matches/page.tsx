"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { MatchForm } from "@/src/components/forms/MatchForm"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { 
  PlusCircle, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  MoreVertical, 
  Edit,
  Search,
  Filter,
  Clock,
  MapPin,
  Trophy,
  Target,
  Users
} from "lucide-react"
import { useMatches, useTeams, useGroups } from "@/src/hooks/useApi"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "react-toastify"

// Match status labels and colors
const statusLabels = {
  upcoming: "Sắp diễn ra",
  in_progress: "Đang diễn ra", 
  completed: "Đã hoàn thành",
  cancelled: "Đã hủy"
}

const statusColors = {
  upcoming: "bg-blue-100 text-blue-800",
  in_progress: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800"
}

interface Match {
  id: number
  group_id: number
  team1_id: number
  team2_id: number
  stage: string
  date: string
  time: string
  location: string
  score1: number
  score2: number
  winner_id: number
  penalty1: number
  penalty2: number
  status: "upcoming" | "in_progress" | "completed" | "cancelled"
  created_at: string
  updated_at: string
}

export default function MatchesPage() {
  const [page, setPage] = useState(1)
  const pageSize = 12
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedMatches, setSelectedMatches] = useState<number[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [matchToDelete, setMatchToDelete] = useState<Match | null>(null)
  const [editingMatch, setEditingMatch] = useState<Match | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGroupId, setSelectedGroupId] = useState<number | "all">("all")
  const [selectedStatus, setSelectedStatus] = useState<string | "all">("all")
  const [selectedStage, setSelectedStage] = useState<string | "all">("all")

  // API hooks
  const { data: matchesResponse, isLoading, error, refetch } = useMatches()
  const { data: teamsResponse } = useTeams()
  const { data: groupsResponse } = useGroups()

  // Filter and search matches
  const filteredMatches = matchesResponse?.data?.filter((match: Match) => {
    const matchesSearch = match.stage.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         match.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGroup = selectedGroupId === "all" || match.group_id === selectedGroupId
    const matchesStatus = selectedStatus === "all" || match.status === selectedStatus
    const matchesStage = selectedStage === "all" || match.stage === selectedStage
    return matchesSearch && matchesGroup && matchesStatus && matchesStage
  }) || []

  // Pagination
  const pagedMatches = filteredMatches.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.max(1, Math.ceil(filteredMatches.length / pageSize))

  const handleFormSuccess = () => {
    setIsCreateDialogOpen(false)
    setIsEditDialogOpen(false)
    setEditingMatch(null)
    refetch()
  }

  // Handle single match delete
  const handleDeleteMatch = (match: Match) => {
    setMatchToDelete(match)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteMatch = async () => {
    if (!matchToDelete) return
    
    setIsDeleting(true)
    try {
      const response = await fetch(`https://live-code-be.ript.vn/api/v1/matches/${matchToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete match')
      }
      
      setDeleteDialogOpen(false)
      setMatchToDelete(null)
      refetch()
      toast.success("Xóa trận đấu thành công!")
    } catch (error) {
      console.error("Failed to delete match:", error)
      toast.error("Có lỗi khi xóa trận đấu")
    } finally {
      setIsDeleting(false)
    }
  }

  // Handle edit match
  const handleEditMatch = (match: Match) => {
    setEditingMatch(match)
    setIsEditDialogOpen(true)
  }

  // Handle checkbox selection
  const handleSelectMatch = (matchId: number, checked: boolean) => {
    if (checked) {
      setSelectedMatches(prev => [...prev, matchId])
    } else {
      setSelectedMatches(prev => prev.filter(id => id !== matchId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedMatches(pagedMatches.map((match: Match) => match.id))
    } else {
      setSelectedMatches([])
    }
  }

  // Get team name by ID
  const getTeamName = (teamId: number) => {
    const team = teamsResponse?.data?.find(t => t.id === teamId)
    return team ? team.name : "Không xác định"
  }

  // Get group name by ID
  const getGroupName = (groupId: number) => {
    const group = groupsResponse?.data?.find(g => g.id === groupId)
    return group ? `Bảng ${group.name}` : "Không xác định"
  }

  // Format date and time
  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(date)
    const formattedDate = dateObj.toLocaleDateString('vi-VN')
    return `${formattedDate} - ${time}`
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý trận đấu" description="Xem và quản lý lịch thi đấu RIPT CUP" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải danh sách trận đấu..." />
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý trận đấu" description="Xem và quản lý lịch thi đấu RIPT CUP" />
        <div className="flex-1 p-8">
          <div className="text-center">
            <p className="text-destructive mb-4">Có lỗi khi tải dữ liệu: {error.message}</p>
            <Button onClick={() => refetch()}>Thử lại</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PageHeader
        title="Quản lý trận đấu"
        description="Xem và quản lý lịch thi đấu của giải đấu"
        action={
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Thêm trận đấu
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Thêm trận đấu mới</DialogTitle>
                <DialogDescription>Nhập thông tin cho trận đấu bạn muốn tạo.</DialogDescription>
              </DialogHeader>
              <ErrorBoundary>
                <MatchForm onSuccess={handleFormSuccess} onCancel={() => setIsCreateDialogOpen(false)} />
              </ErrorBoundary>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex-1 space-y-6 p-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Tìm kiếm theo giai đoạn, địa điểm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedGroupId.toString()} onValueChange={(value) => setSelectedGroupId(value === "all" ? "all" : parseInt(value))}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn bảng" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả bảng</SelectItem>
              {groupsResponse?.data?.map((group) => (
                <SelectItem key={group.id} value={group.id.toString()}>
                  Bảng {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value="upcoming">Sắp diễn ra</SelectItem>
              <SelectItem value="in_progress">Đang diễn ra</SelectItem>
              <SelectItem value="completed">Đã hoàn thành</SelectItem>
              <SelectItem value="cancelled">Đã hủy</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedStage} onValueChange={setSelectedStage}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn giai đoạn" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả giai đoạn</SelectItem>
              <SelectItem value="Vòng bảng">Vòng bảng</SelectItem>
              <SelectItem value="Vòng 1/8">Vòng 1/8</SelectItem>
              <SelectItem value="Vòng 1/4">Vòng 1/4</SelectItem>
              <SelectItem value="Vòng 1/2">Vòng 1/2</SelectItem>
              <SelectItem value="Chung kết">Chung kết</SelectItem>
              <SelectItem value="Tranh hạng ba">Tranh hạng ba</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Matches Grid */}
        {filteredMatches.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Không tìm thấy trận đấu</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedGroupId !== "all" || selectedStatus !== "all" || selectedStage !== "all"
                ? "Thử thay đổi bộ lọc để xem kết quả khác."
                : "Hãy tạo trận đấu đầu tiên để bắt đầu quản lý lịch thi đấu."
              }
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Tạo trận đấu đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Select All */}
            {filteredMatches.length > 0 && (
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/50">
                <Checkbox
                  id="select-all"
                  checked={selectedMatches.length === pagedMatches.length && pagedMatches.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                />
                <label htmlFor="select-all" className="text-sm font-medium">
                  Chọn tất cả ({selectedMatches.length}/{pagedMatches.length})
                </label>
              </div>
            )}

            {/* Matches Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {pagedMatches.map((match: Match) => (
                <Card key={match.id} className={selectedMatches.includes(match.id) ? "ring-2 ring-primary" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={selectedMatches.includes(match.id)}
                          onCheckedChange={(checked) => handleSelectMatch(match.id, checked as boolean)}
                        />
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base">{match.stage}</CardTitle>
                          <p className="text-sm text-muted-foreground">{getGroupName(match.group_id)}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditMatch(match)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteMatch(match)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Xóa trận đấu
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge className={statusColors[match.status]}>
                          {statusLabels[match.status]}
                        </Badge>
                      </div>
                      
                      {/* Teams */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{getTeamName(match.team1_id)}</span>
                          </div>
                          <div className="text-center">
                            <span className="text-lg font-bold">
                              {match.score1 !== undefined ? match.score1 : "-"}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{getTeamName(match.team2_id)}</span>
                          </div>
                          <div className="text-center">
                            <span className="text-lg font-bold">
                              {match.score2 !== undefined ? match.score2 : "-"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Penalty (if any) */}
                      {(match.penalty1 > 0 || match.penalty2 > 0) && (
                        <div className="text-center text-sm text-muted-foreground">
                          Penalty: {match.penalty1} - {match.penalty2}
                        </div>
                      )}

                      {/* Winner */}
                      {match.winner_id && (
                        <div className="flex items-center gap-2">
                          <Trophy className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm font-medium text-yellow-600">
                            Thắng: {getTeamName(match.winner_id)}
                          </span>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span>{formatDateTime(match.date, match.time)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="truncate">{match.location}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {filteredMatches.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                  <ChevronLeft className="h-4 w-4" />
                  Trước
                </Button>
                <span className="text-sm text-muted-foreground">
                  Trang {page}/{totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Sau
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa trận đấu</DialogTitle>
            <DialogDescription>Cập nhật thông tin cho trận đấu.</DialogDescription>
          </DialogHeader>
          <ErrorBoundary>
            <MatchForm 
              editingMatch={editingMatch || undefined}
              onSuccess={handleFormSuccess} 
              onCancel={() => {
                setIsEditDialogOpen(false)
                setEditingMatch(null)
              }} 
            />
          </ErrorBoundary>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa trận đấu"
        description={`Bạn có chắc chắn muốn xóa trận đấu "${matchToDelete?.stage}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={confirmDeleteMatch}
        isLoading={isDeleting}
        variant="destructive"
      />
    </div>
  )
}