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
import { GroupForm } from "@/src/components/forms/GroupForm"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { PlusCircle, Users, ChevronLeft, ChevronRight, Trash2, MoreVertical } from "lucide-react"
import { useGroups, useCreateGroup } from "@/src/hooks/useApi"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "react-toastify"

// Định nghĩa kiểu dữ liệu cho API response
interface ApiGroup {
  id: number
  created_at: string
  updated_at: string
  name: string
  description: string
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
  data: ApiGroup[]
}

interface DisplayGroup {
  id: number
  group: string
  description: string
  created_at: string
  teams: Array<{
    id: string
    name: string
    points: number
    wins: number
    draws: number
    losses: number
  }>
}

export default function GroupsPage() {
  const [page, setPage] = useState(1)
  const pageSize = 8
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<number[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false)
  const [groupToDelete, setGroupToDelete] = useState<DisplayGroup | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)

  // Sử dụng API thực thay vì mock data
  const { data: groupsResponse, isLoading, error, refetch } = useGroups()
  const createGroupMutation = useCreateGroup()

  // Chuyển đổi dữ liệu API thành format hiển thị
  const displayGroups: DisplayGroup[] = groupsResponse?.data?.map((group: ApiGroup) => ({
    id: group.id,
    group: group.name,
    description: group.description,
    created_at: group.created_at,
    teams: [] // TODO: Sẽ cần API riêng để lấy teams của từng group
  })) || []

  // Phân trang
  const pagedGroups = displayGroups.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.max(1, Math.ceil(displayGroups.length / pageSize))

  const handleFormSuccess = () => {
    setIsDialogOpen(false)
    refetch() // Làm mới danh sách groups sau khi tạo mới
  }

  // Handle single group delete
  const handleDeleteGroup = (group: DisplayGroup) => {
    setGroupToDelete(group)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteGroup = async () => {
    if (!groupToDelete) return
    
    setIsDeleting(true)
    try {
      const response = await fetch(`https://live-code-be.ript.vn/api/v1/groups/${groupToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete group')
      }
      
      setDeleteDialogOpen(false)
      setGroupToDelete(null)
      refetch()
      toast.success("Xóa bảng thành công!")
    } catch (error) {
      console.error("Failed to delete group:", error)
      toast.error("Có lỗi khi xóa bảng")
    } finally {
      setIsDeleting(false)
    }
  }

  // Handle bulk delete
  const handleBulkDelete = () => {
    if (selectedGroups.length === 0) return
    setBulkDeleteDialogOpen(true)
  }

  const confirmBulkDelete = async () => {
    setIsBulkDeleting(true)
    try {
      const response = await fetch('https://live-code-be.ript.vn/api/v1/groups/bulk', {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedGroups)
      })
      
      if (!response.ok) {
        throw new Error('Failed to bulk delete groups')
      }
      
      setBulkDeleteDialogOpen(false)
      setSelectedGroups([])
      refetch()
      toast.success(`Xóa ${selectedGroups.length} bảng thành công!`)
    } catch (error) {
      console.error("Failed to bulk delete groups:", error)
      toast.error("Có lỗi khi xóa các bảng")
    } finally {
      setIsBulkDeleting(false)
    }
  }

  // Handle checkbox selection
  const handleSelectGroup = (groupId: number, checked: boolean) => {
    if (checked) {
      setSelectedGroups(prev => [...prev, groupId])
    } else {
      setSelectedGroups(prev => prev.filter(id => id !== groupId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedGroups(pagedGroups.map(group => group.id))
    } else {
      setSelectedGroups([])
    }
  }

  // Hiển thị loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
            <PageHeader title="Quản lý bảng" description="Xem và quản lý các bảng đấu RIPT CUP" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải danh sách bảng..." />
        </div>
      </div>
    )
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
            <PageHeader title="Quản lý bảng" description="Xem và quản lý các bảng đấu RIPT CUP" />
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
        title="Quản lý bảng"
        description="Xem và quản lý các bảng đấu (A, B, C, D, ...)"
        action={
          <div className="flex gap-2">
            {selectedGroups.length > 0 && (
              <Button
                variant="destructive"
                onClick={handleBulkDelete}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Xóa ({selectedGroups.length})
              </Button>
            )}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <PlusCircle className="h-4 w-4" />
                  Thêm bảng
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Thêm bảng đấu mới</DialogTitle>
                  <DialogDescription>Nhập tên và mô tả cho bảng đấu bạn muốn tạo.</DialogDescription>
                </DialogHeader>
                <ErrorBoundary>
                  <GroupForm onSuccess={handleFormSuccess} onCancel={() => setIsDialogOpen(false)} />
                </ErrorBoundary>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="flex-1 space-y-6 p-8">
        {displayGroups.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có bảng đấu nào</h3>
            <p className="text-muted-foreground mb-4">Hãy tạo bảng đấu đầu tiên để bắt đầu quản lý giải đấu.</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Tạo bảng đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Select All Checkbox */}
            {displayGroups.length > 0 && (
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/50">
                <Checkbox
                  id="select-all"
                  checked={selectedGroups.length === pagedGroups.length && pagedGroups.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                />
                <label htmlFor="select-all" className="text-sm font-medium">
                  Chọn tất cả ({selectedGroups.length}/{pagedGroups.length})
                </label>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pagedGroups.map((group) => (
                <Card key={group.id} className={selectedGroups.includes(group.id) ? "ring-2 ring-primary" : ""}>
                  <CardContent className="pt-6">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          checked={selectedGroups.includes(group.id)}
                          onCheckedChange={(checked) => handleSelectGroup(group.id, checked as boolean)}
                        />
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Bảng {group.group}</p>
                          <p className="text-2xl font-bold text-card-foreground">{group.teams.length} đội</p>
                          {group.description && (
                            <p className="text-xs text-muted-foreground mt-1">{group.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-6 w-6 text-secondary" />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleDeleteGroup(group)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Xóa bảng
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    {group.teams.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Đội</TableHead>
                            <TableHead className="text-center">Trận</TableHead>
                            <TableHead className="text-center">Điểm</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[...group.teams]
                            .sort((a, b) => b.points - a.points)
                            .slice(0, 5)
                            .map((t) => (
                              <TableRow key={t.id}>
                                <TableCell className="font-medium">{t.name}</TableCell>
                                <TableCell className="text-center">{t.wins + t.draws + t.losses}</TableCell>
                                <TableCell className="text-center">
                                  <span className="font-bold text-primary">{t.points}</span>
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-sm text-muted-foreground">Chưa có đội nào trong bảng này</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {displayGroups.length > 0 && totalPages > 1 && (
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

      {/* Single Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa bảng đấu"
        description={`Bạn có chắc chắn muốn xóa bảng "${groupToDelete?.group}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={confirmDeleteGroup}
        isLoading={isDeleting}
        variant="destructive"
      />

      {/* Bulk Delete Confirmation Dialog */}
      <ConfirmDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        title="Xóa nhiều bảng đấu"
        description={`Bạn có chắc chắn muốn xóa ${selectedGroups.length} bảng đã chọn? Hành động này không thể hoàn tác.`}
        confirmText="Xóa tất cả"
        cancelText="Hủy"
        onConfirm={confirmBulkDelete}
        isLoading={isBulkDeleting}
        variant="destructive"
      />
    </div>
  )
}