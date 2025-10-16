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
import type { Team } from "@/lib/mock-data"

interface TeamDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  team?: Team
  onSave: (team: Partial<Team>) => void
}

export function TeamDialog({ open, onOpenChange, team, onSave }: TeamDialogProps) {
  const [formData, setFormData] = useState<Partial<Team>>(
    team || {
      name: "",
      group: "A",
      coach: "",
      captain: "",
      playerCount: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
    },
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{team ? "Chỉnh sửa đội bóng" : "Thêm đội bóng mới"}</DialogTitle>
            <DialogDescription>
              {team ? "Cập nhật thông tin đội bóng" : "Nhập thông tin đội bóng mới"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Tên đội</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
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
            <div className="grid gap-2">
              <Label htmlFor="coach">Huấn luyện viên</Label>
              <Input
                id="coach"
                value={formData.coach}
                onChange={(e) => setFormData({ ...formData, coach: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="captain">Đội trưởng</Label>
              <Input
                id="captain"
                value={formData.captain}
                onChange={(e) => setFormData({ ...formData, captain: e.target.value })}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit">{team ? "Cập nhật" : "Thêm mới"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
