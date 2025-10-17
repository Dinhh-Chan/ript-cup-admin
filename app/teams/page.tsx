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
import { TeamForm } from "@/src/components/forms/TeamForm"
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
  Filter,
  Search
} from "lucide-react"
import { useTeams, useGroups } from "@/src/hooks/useApi"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "react-toastify"

// Team type labels
const teamTypeLabels = {
  class: "Lớp",
  lecturer: "Giảng viên", 
  guest: "Đội khách mời"
}

const teamTypeColors = {
  class: "bg-blue-100 text-blue-800",
  lecturer: "bg-green-100 text-green-800",
  guest: "bg-purple-100 text-purple-800"
}

interface Team {
  id: number
  group_id: number
  name: string
  type: "class" | "lecturer" | "guest"
  description: string
  logo_url: string
  created_at: string
  updated_at: string
}

export default function TeamsPage() {
  const [page, setPage] = useState(1)
  const pageSize = 12
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedTeams, setSelectedTeams] = useState<number[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null)
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGroupId, setSelectedGroupId] = useState<number | "all">("all")
  const [selectedType, setSelectedType] = useState<string | "all">("all")

  // API hooks
  const { data: teamsResponse, isLoading, error, refetch } = useTeams()
  const { data: groupsResponse } = useGroups()

  // Filter and search teams
  const filteredTeams = teamsResponse?.data?.filter((team: Team) => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGroup = selectedGroupId === "all" || team.group_id === selectedGroupId
    const matchesType = selectedType === "all" || team.type === selectedType
    return matchesSearch && matchesGroup && matchesType
  }) || []

  // Pagination
  const pagedTeams = filteredTeams.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.max(1, Math.ceil(filteredTeams.length / pageSize))

  const handleFormSuccess = () => {
    console.log("handleFormSuccess called - closing dialogs and refetching data")
    
    // Close dialogs
    if (isCreateDialogOpen) {
      setIsCreateDialogOpen(false)
    }
    
    if (isEditDialogOpen) {
      setIsEditDialogOpen(false)
    }
    
    // Clear editing team
    if (editingTeam) {
      setEditingTeam(null)
    }
    
    // Refetch data
    console.log("Refetching teams data...")
    refetch()
  }

  // Handle single team delete
  const handleDeleteTeam = (team: Team) => {
    setTeamToDelete(team)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteTeam = async () => {
    if (!teamToDelete) return
    
    setIsDeleting(true)
    try {
      const response = await fetch(`https://live-code-be.ript.vn/api/v1/teams-tournament/${teamToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete team')
      }
      
      setDeleteDialogOpen(false)
      setTeamToDelete(null)
      refetch()
      toast.success("Xóa đội bóng thành công!")
    } catch (error) {
      console.error("Failed to delete team:", error)
      toast.error("Có lỗi khi xóa đội bóng")
    } finally {
      setIsDeleting(false)
    }
  }

  // Handle edit team
  const handleEditTeam = (team: Team) => {
    setEditingTeam(team)
    setIsEditDialogOpen(true)
  }

  // Handle checkbox selection
  const handleSelectTeam = (teamId: number, checked: boolean) => {
    if (checked) {
      setSelectedTeams(prev => [...prev, teamId])
    } else {
      setSelectedTeams(prev => prev.filter(id => id !== teamId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTeams(pagedTeams.map((team: Team) => team.id))
    } else {
      setSelectedTeams([])
    }
  }

  // Get group name by ID
  const getGroupName = (groupId: number) => {
    const group = groupsResponse?.data?.find(g => g.id === groupId)
    return group ? `Bảng ${group.name}` : "Không xác định"
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý đội bóng" description="Xem và quản lý các đội bóng trong RIPT CUP" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải danh sách đội bóng..." />
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý đội bóng" description="Xem và quản lý các đội bóng trong RIPT CUP" />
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
        title="Quản lý đội bóng"
        description="Xem và quản lý các đội bóng trong giải đấu"
        action={
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Thêm đội bóng
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Thêm đội bóng mới</DialogTitle>
                  <DialogDescription>Nhập thông tin cho đội bóng bạn muốn tạo.</DialogDescription>
                </DialogHeader>
                <ErrorBoundary>
                  <TeamForm onSuccess={handleFormSuccess} onCancel={() => setIsCreateDialogOpen(false)} />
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
              placeholder="Tìm kiếm đội bóng..."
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
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Chọn loại" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả loại</SelectItem>
              <SelectItem value="class">Lớp</SelectItem>
              <SelectItem value="lecturer">Giảng viên</SelectItem>
              <SelectItem value="guest">Đội khách mời</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Teams Grid */}
        {filteredTeams.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Không tìm thấy đội bóng</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedGroupId !== "all" || selectedType !== "all"
                ? "Thử thay đổi bộ lọc để xem kết quả khác."
                : "Hãy tạo đội bóng đầu tiên để bắt đầu quản lý giải đấu."
              }
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Tạo đội bóng đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Select All */}
            {filteredTeams.length > 0 && (
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/50">
                <Checkbox
                  id="select-all"
                  checked={selectedTeams.length === pagedTeams.length && pagedTeams.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                />
                <label htmlFor="select-all" className="text-sm font-medium">
                  Chọn tất cả ({selectedTeams.length}/{pagedTeams.length})
                </label>
              </div>
            )}

            {/* Teams Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pagedTeams.map((team: Team) => (
                <Card key={team.id} className={selectedTeams.includes(team.id) ? "ring-2 ring-primary" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={selectedTeams.includes(team.id)}
                          onCheckedChange={(checked) => handleSelectTeam(team.id, checked as boolean)}
                        />
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={team.logo_url} alt={team.name} />
                          <AvatarFallback>{team.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base truncate">{team.name}</CardTitle>
                          <p className="text-sm text-muted-foreground">{getGroupName(team.group_id)}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditTeam(team)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteTeam(team)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Xóa đội
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <Badge className={teamTypeColors[team.type]}>
                        {teamTypeLabels[team.type]}
                      </Badge>
                      
                      {team.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {team.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Tạo: {new Date(team.created_at).toLocaleDateString('vi-VN')}</span>
                        <span>Cập nhật: {new Date(team.updated_at).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {filteredTeams.length > 0 && totalPages > 1 && (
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
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa đội bóng</DialogTitle>
            <DialogDescription>Cập nhật thông tin cho đội bóng.</DialogDescription>
          </DialogHeader>
          <ErrorBoundary>
            <TeamForm 
              editingTeam={editingTeam ? {
                id: editingTeam.id,
                group_id: editingTeam.group_id,
                name: editingTeam.name,
                type: editingTeam.type,
                description: editingTeam.description || "",
                logo_url: editingTeam.logo_url || "",
              } : undefined}
              onSuccess={handleFormSuccess} 
              onCancel={() => {
                console.log("Cancel button clicked");
                setIsEditDialogOpen(false)
                setEditingTeam(null)
              }} 
            />
          </ErrorBoundary>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa đội bóng"
        description={`Bạn có chắc chắn muốn xóa đội "${teamToDelete?.name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={confirmDeleteTeam}
        isLoading={isDeleting}
        variant="destructive"
      />
    </div>
  )
}