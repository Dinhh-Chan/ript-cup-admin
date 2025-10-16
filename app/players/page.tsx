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
import { PlayerForm } from "@/src/components/forms/PlayerForm"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  PlusCircle, 
  Users, 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  MoreVertical, 
  Edit,
  Search,
  Filter,
  Phone,
  Calendar,
  Ruler,
  Weight,
  Target,
  Shield
} from "lucide-react"
import { usePlayers, useTeams } from "@/src/hooks/useApi"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "react-toastify"

// Player position labels and colors
const positionLabels = {
  starter: "Đá chính",
  substitute: "Dự bị"
}

const positionColors = {
  starter: "bg-green-100 text-green-800",
  substitute: "bg-yellow-100 text-yellow-800"
}

interface Player {
  id: number
  team_id: number
  student_code: string
  name: string
  date_of_birth: string
  phone_number: string
  height: number
  weight: number
  position: "starter" | "substitute"
  role: string
  goals: number
  clean_sheets: number
  yellow_cards: number
  red_cards: number
  created_at: string
  updated_at: string
}

export default function PlayersPage() {
  const [page, setPage] = useState(1)
  const pageSize = 12
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedPlayers, setSelectedPlayers] = useState<number[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null)
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTeamId, setSelectedTeamId] = useState<number | "all">("all")
  const [selectedPosition, setSelectedPosition] = useState<string | "all">("all")
  const [selectedRole, setSelectedRole] = useState<string | "all">("all")

  // API hooks
  const { data: playersResponse, isLoading, error, refetch } = usePlayers()
  const { data: teamsResponse } = useTeams()

  // Filter and search players
  const filteredPlayers = playersResponse?.data?.filter((player: Player) => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         player.student_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         player.phone_number.includes(searchTerm)
    const matchesTeam = selectedTeamId === "all" || player.team_id === selectedTeamId
    const matchesPosition = selectedPosition === "all" || player.position === selectedPosition
    const matchesRole = selectedRole === "all" || player.role === selectedRole
    return matchesSearch && matchesTeam && matchesPosition && matchesRole
  }) || []

  // Pagination
  const pagedPlayers = filteredPlayers.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.max(1, Math.ceil(filteredPlayers.length / pageSize))

  const handleFormSuccess = () => {
    setIsCreateDialogOpen(false)
    setIsEditDialogOpen(false)
    setEditingPlayer(null)
    refetch()
  }

  // Handle single player delete
  const handleDeletePlayer = (player: Player) => {
    setPlayerToDelete(player)
    setDeleteDialogOpen(true)
  }

  const confirmDeletePlayer = async () => {
    if (!playerToDelete) return
    
    setIsDeleting(true)
    try {
      const response = await fetch(`https://live-code-be.ript.vn/api/v1/players/${playerToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete player')
      }
      
      setDeleteDialogOpen(false)
      setPlayerToDelete(null)
      refetch()
      toast.success("Xóa cầu thủ thành công!")
    } catch (error) {
      console.error("Failed to delete player:", error)
      toast.error("Có lỗi khi xóa cầu thủ")
    } finally {
      setIsDeleting(false)
    }
  }

  // Handle edit player
  const handleEditPlayer = (player: Player) => {
    setEditingPlayer(player)
    setIsEditDialogOpen(true)
  }

  // Handle checkbox selection
  const handleSelectPlayer = (playerId: number, checked: boolean) => {
    if (checked) {
      setSelectedPlayers(prev => [...prev, playerId])
    } else {
      setSelectedPlayers(prev => prev.filter(id => id !== playerId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPlayers(pagedPlayers.map((player: Player) => player.id))
    } else {
      setSelectedPlayers([])
    }
  }

  // Get team name by ID
  const getTeamName = (teamId: number) => {
    const team = teamsResponse?.data?.find(t => t.id === teamId)
    return team ? team.name : "Không xác định"
  }

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý cầu thủ" description="Xem và quản lý danh sách cầu thủ RIPT CUP" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải danh sách cầu thủ..." />
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý cầu thủ" description="Xem và quản lý danh sách cầu thủ RIPT CUP" />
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
        title="Quản lý cầu thủ"
        description="Xem và quản lý danh sách cầu thủ trong giải đấu"
        action={
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Thêm cầu thủ
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Thêm cầu thủ mới</DialogTitle>
                <DialogDescription>Nhập thông tin cho cầu thủ bạn muốn tạo.</DialogDescription>
              </DialogHeader>
              <ErrorBoundary>
                <PlayerForm onSuccess={handleFormSuccess} onCancel={() => setIsCreateDialogOpen(false)} />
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
              placeholder="Tìm kiếm theo tên, mã SV, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedTeamId.toString()} onValueChange={(value) => setSelectedTeamId(value === "all" ? "all" : parseInt(value))}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn đội" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả đội</SelectItem>
              {teamsResponse?.data?.map((team) => (
                <SelectItem key={team.id} value={team.id.toString()}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedPosition} onValueChange={setSelectedPosition}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn vị trí" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả vị trí</SelectItem>
              <SelectItem value="starter">Đá chính</SelectItem>
              <SelectItem value="substitute">Dự bị</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn vai trò" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả vai trò</SelectItem>
              <SelectItem value="Thủ môn">Thủ môn</SelectItem>
              <SelectItem value="Hậu vệ">Hậu vệ</SelectItem>
              <SelectItem value="Trung vệ">Trung vệ</SelectItem>
              <SelectItem value="Tiền vệ">Tiền vệ</SelectItem>
              <SelectItem value="Tiền đạo">Tiền đạo</SelectItem>
              <SelectItem value="Cầu thủ đa năng">Cầu thủ đa năng</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Players Grid */}
        {filteredPlayers.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Không tìm thấy cầu thủ</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedTeamId !== "all" || selectedPosition !== "all" || selectedRole !== "all"
                ? "Thử thay đổi bộ lọc để xem kết quả khác."
                : "Hãy tạo cầu thủ đầu tiên để bắt đầu quản lý đội hình."
              }
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Tạo cầu thủ đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Select All */}
            {filteredPlayers.length > 0 && (
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/50">
                <Checkbox
                  id="select-all"
                  checked={selectedPlayers.length === pagedPlayers.length && pagedPlayers.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                />
                <label htmlFor="select-all" className="text-sm font-medium">
                  Chọn tất cả ({selectedPlayers.length}/{pagedPlayers.length})
                </label>
              </div>
            )}

            {/* Players Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pagedPlayers.map((player: Player) => (
                <Card key={player.id} className={selectedPlayers.includes(player.id) ? "ring-2 ring-primary" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={selectedPlayers.includes(player.id)}
                          onCheckedChange={(checked) => handleSelectPlayer(player.id, checked as boolean)}
                        />
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="text-lg font-semibold">
                            {player.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base truncate">{player.name}</CardTitle>
                          <p className="text-sm text-muted-foreground">{player.student_code}</p>
                          <p className="text-xs text-muted-foreground">{getTeamName(player.team_id)}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditPlayer(player)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeletePlayer(player)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Xóa cầu thủ
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge className={positionColors[player.position]}>
                          {positionLabels[player.position]}
                        </Badge>
                        <Badge variant="outline">
                          {player.role}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span>{calculateAge(player.date_of_birth)} tuổi</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="truncate">{player.phone_number}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Ruler className="h-3 w-3 text-muted-foreground" />
                          <span>{player.height}cm</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Weight className="h-3 w-3 text-muted-foreground" />
                          <span>{player.weight}kg</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-2 text-xs">
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Target className="h-3 w-3 text-green-600" />
                            <span className="font-medium">{player.goals}</span>
                          </div>
                          <p className="text-muted-foreground">Bàn</p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Shield className="h-3 w-3 text-blue-600" />
                            <span className="font-medium">{player.clean_sheets}</span>
                          </div>
                          <p className="text-muted-foreground">Sạch</p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <div className="h-3 w-3 rounded-full bg-yellow-400"></div>
                            <span className="font-medium">{player.yellow_cards}</span>
                          </div>
                          <p className="text-muted-foreground">Vàng</p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <div className="h-3 w-3 rounded-full bg-red-500"></div>
                            <span className="font-medium">{player.red_cards}</span>
                          </div>
                          <p className="text-muted-foreground">Đỏ</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {filteredPlayers.length > 0 && totalPages > 1 && (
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
            <DialogTitle>Chỉnh sửa cầu thủ</DialogTitle>
            <DialogDescription>Cập nhật thông tin cho cầu thủ.</DialogDescription>
          </DialogHeader>
          <ErrorBoundary>
            <PlayerForm 
              editingPlayer={editingPlayer || undefined}
              onSuccess={handleFormSuccess} 
              onCancel={() => {
                setIsEditDialogOpen(false)
                setEditingPlayer(null)
              }} 
            />
          </ErrorBoundary>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa cầu thủ"
        description={`Bạn có chắc chắn muốn xóa cầu thủ "${playerToDelete?.name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={confirmDeletePlayer}
        isLoading={isDeleting}
        variant="destructive"
      />
    </div>
  )
}