"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Match } from "@/lib/mock-data"
import { mockTeams } from "@/lib/mock-data"

interface MatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  match?: Match
  onSave: (match: Partial<Match>) => void
}

export function MatchDialog({ open, onOpenChange, match, onSave }: MatchDialogProps) {
  const [formData, setFormData] = useState<Partial<Match>>(
    match || {
      team1Id: "",
      team2Id: "",
      date: "",
      time: "",
      location: "Sân bóng trường",
      stage: "Vòng bảng",
      group: "A",
      status: "scheduled",
    },
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{match ? "Chỉnh sửa trận đấu" : "Thêm trận đấu mới"}</DialogTitle>
            <DialogDescription>
              {match ? "Cập nhật thông tin trận đấu" : "Nhập thông tin trận đấu mới"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="team1">Đội 1</Label>
                <Select
                  value={formData.team1Id}
                  onValueChange={(value) => setFormData({ ...formData, team1Id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn đội 1" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="team2">Đội 2</Label>
                <Select
                  value={formData.team2Id}
                  onValueChange={(value) => setFormData({ ...formData, team2Id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn đội 2" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">Ngày thi đấu</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="time">Giờ thi đấu</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Địa điểm</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="stage">Vòng đấu</Label>
                <Select value={formData.stage} onValueChange={(value) => setFormData({ ...formData, stage: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Vòng bảng">Vòng bảng</SelectItem>
                    <SelectItem value="Vòng 1/8">Vòng 1/8</SelectItem>
                    <SelectItem value="Tứ kết">Tứ kết</SelectItem>
                    <SelectItem value="Bán kết">Bán kết</SelectItem>
                    <SelectItem value="Chung kết">Chung kết</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="group">Bảng đấu</Label>
                <Select value={formData.group} onValueChange={(value) => setFormData({ ...formData, group: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Bảng A</SelectItem>
                    <SelectItem value="B">Bảng B</SelectItem>
                    <SelectItem value="C">Bảng C</SelectItem>
                    <SelectItem value="D">Bảng D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="status">Trạng thái</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as Match["status"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Chưa đấu</SelectItem>
                    <SelectItem value="live">Đang đấu</SelectItem>
                    <SelectItem value="finished">Đã kết thúc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="score1">Tỷ số đội 1</Label>
                <Input
                  id="score1"
                  type="number"
                  min="0"
                  value={formData.score1 ?? ""}
                  onChange={(e) =>
                    setFormData({ ...formData, score1: e.target.value ? Number.parseInt(e.target.value) : undefined })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="score2">Tỷ số đội 2</Label>
                <Input
                  id="score2"
                  type="number"
                  min="0"
                  value={formData.score2 ?? ""}
                  onChange={(e) =>
                    setFormData({ ...formData, score2: e.target.value ? Number.parseInt(e.target.value) : undefined })
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit">{match ? "Cập nhật" : "Thêm mới"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
