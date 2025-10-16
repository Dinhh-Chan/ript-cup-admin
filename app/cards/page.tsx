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
import { CardForm } from "@/src/components/forms/CardForm"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"
import { ErrorBoundary } from "@/src/components/common/ErrorBoundary"
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, ChevronLeft, ChevronRight, Trash2, Edit, MoreVertical, Filter } from "lucide-react"
import { useCards, useMatches, usePlayers } from "@/src/hooks/useApi"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "react-toastify"

// Định nghĩa kiểu dữ liệu cho API response
interface ApiCard {
  id: number
  match_id: number
  player_id: number
  type: "yellow" | "red"
  time: number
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
  data: ApiCard[]
}

interface DisplayCard extends ApiCard {
  player_name?: string
  player_student_code?: string
  match_info?: string
  team_name?: string
}

export default function CardsPage() {
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<DisplayCard | null>(null)
  const [selectedCards, setSelectedCards] = useState<number[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [cardToDelete, setCardToDelete] = useState<DisplayCard | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [filterType, setFilterType] = useState<string>("all")

  // Fetch data
  const { data: cardsResponse, isLoading, error, refetch } = useCards()
  const { data: matchesResponse } = useMatches()
  const { data: playersResponse } = usePlayers()

  const matches = matchesResponse?.data || []
  const players = playersResponse?.data || []

  // Chuyển đổi dữ liệu API thành format hiển thị
  const displayCards: DisplayCard[] = (cardsResponse?.data || []).map((card: ApiCard) => {
    const player = players.find(p => p.id === card.player_id)
    const match = matches.find(m => m.id === card.match_id)
    
    return {
      ...card,
      player_name: player?.name || `Player ${card.player_id}`,
      player_student_code: player?.student_code || "",
      match_info: match ? `${match.date} ${match.time}` : `Match ${card.match_id}`,
      team_name: player ? `Team ${player.team_id}` : `Team ?`,
    }
  })

  // Filter cards by type
  const filteredCards = filterType === "all" 
    ? displayCards 
    : displayCards.filter(card => card.type === filterType)

  // Phân trang
  const pagedCards = filteredCards.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.max(1, Math.ceil(filteredCards.length / pageSize))

  const handleFormSuccess = () => {
    setIsDialogOpen(false)
    setEditingCard(null)
    refetch()
  }

  const handleEditCard = (card: DisplayCard) => {
    setEditingCard(card)
    setIsDialogOpen(true)
  }

  // Handle single card delete
  const handleDeleteCard = (card: DisplayCard) => {
    setCardToDelete(card)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteCard = async () => {
    if (!cardToDelete) return

    setIsDeleting(true)
    try {
      const response = await fetch(`https://live-code-be.ript.vn/api/v1/cards/${cardToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to delete card')
      }

      setDeleteDialogOpen(false)
      setCardToDelete(null)
      refetch()
      toast.success("Xóa thẻ phạt thành công!")
    } catch (error) {
      console.error("Failed to delete card:", error)
      toast.error("Có lỗi khi xóa thẻ phạt")
    } finally {
      setIsDeleting(false)
    }
  }

  // Handle checkbox selection
  const handleSelectCard = (cardId: number, checked: boolean) => {
    if (checked) {
      setSelectedCards(prev => [...prev, cardId])
    } else {
      setSelectedCards(prev => prev.filter(id => id !== cardId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCards(pagedCards.map(card => card.id))
    } else {
      setSelectedCards([])
    }
  }

  // Hiển thị loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý thẻ phạt" description="Xem và quản lý thẻ phạt trong các trận đấu" />
        <div className="flex-1 p-8">
          <LoadingSpinner size="lg" text="Đang tải danh sách thẻ phạt..." />
        </div>
      </div>
    )
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Quản lý thẻ phạt" description="Xem và quản lý thẻ phạt trong các trận đấu" />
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
  const yellowCards = displayCards.filter(card => card.type === "yellow").length
  const redCards = displayCards.filter(card => card.type === "red").length
  const totalCards = displayCards.length

  return (
    <div className="flex min-h-screen flex-col">
      <PageHeader
        title="Quản lý thẻ phạt"
        description="Xem và quản lý thẻ phạt trong các trận đấu RIPT CUP"
        action={
          <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Thêm thẻ phạt
          </Button>
        }
      />

      <div className="flex-1 space-y-6 p-8">
        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng thẻ phạt</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCards}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thẻ vàng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{yellowCards}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thẻ đỏ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{redCards}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Lọc theo loại" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="yellow">Thẻ vàng</SelectItem>
                <SelectItem value="red">Thẻ đỏ</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {selectedCards.length > 0 && (
            <Badge variant="secondary">
              Đã chọn {selectedCards.length} thẻ
            </Badge>
          )}
        </div>

        {displayCards.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🟨</div>
            <h3 className="text-lg font-semibold mb-2">Chưa có thẻ phạt nào</h3>
            <p className="text-muted-foreground mb-4">Hãy thêm thẻ phạt đầu tiên để bắt đầu theo dõi.</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Thêm thẻ phạt đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Select All Checkbox */}
            {filteredCards.length > 0 && (
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/50">
                <Checkbox
                  id="select-all"
                  checked={selectedCards.length === pagedCards.length && pagedCards.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                />
                <label htmlFor="select-all" className="text-sm font-medium">
                  Chọn tất cả ({selectedCards.length}/{pagedCards.length})
                </label>
              </div>
            )}

            {/* Cards Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>Cầu thủ</TableHead>
                      <TableHead>Trận đấu</TableHead>
                      <TableHead>Loại thẻ</TableHead>
                      <TableHead>Phút</TableHead>
                      <TableHead>Ngày tạo</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedCards.map((card) => (
                      <TableRow key={card.id} className={selectedCards.includes(card.id) ? "bg-muted/50" : ""}>
                        <TableCell>
                          <Checkbox
                            checked={selectedCards.includes(card.id)}
                            onCheckedChange={(checked) => handleSelectCard(card.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{card.player_name}</div>
                            <div className="text-sm text-muted-foreground">{card.player_student_code}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{card.match_info}</div>
                          <div className="text-xs text-muted-foreground">{card.team_name}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={card.type === "red" ? "destructive" : "secondary"}>
                            {card.type === "red" ? "Thẻ đỏ" : "Thẻ vàng"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono">{card.time}'</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {new Date(card.created_at).toLocaleDateString("vi-VN")}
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
                              <DropdownMenuItem onClick={() => handleEditCard(card)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Chỉnh sửa
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeleteCard(card)}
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
          </div>
        )}

        {/* Pagination */}
        {filteredCards.length > 0 && totalPages > 1 && (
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

      {/* Create/Edit Card Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingCard ? "Chỉnh sửa thẻ phạt" : "Thêm thẻ phạt mới"}
            </DialogTitle>
            <DialogDescription>
              {editingCard 
                ? "Cập nhật thông tin thẻ phạt." 
                : "Nhập thông tin thẻ phạt mới để thêm vào hệ thống."
              }
            </DialogDescription>
          </DialogHeader>
          <ErrorBoundary>
            <CardForm 
              onSuccess={handleFormSuccess} 
              onCancel={() => {
                setIsDialogOpen(false)
                setEditingCard(null)
              }}
              editingCard={editingCard}
            />
          </ErrorBoundary>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Xóa thẻ phạt"
        description={`Bạn có chắc chắn muốn xóa thẻ ${cardToDelete?.type === "red" ? "đỏ" : "vàng"} của ${cardToDelete?.player_name}? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={confirmDeleteCard}
        isLoading={isDeleting}
        variant="destructive"
      />
    </div>
  )
}
