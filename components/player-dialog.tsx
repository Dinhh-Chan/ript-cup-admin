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
import { Checkbox } from "@/components/ui/checkbox"
import type { Player } from "@/lib/mock-data"
import { mockTeams } from "@/lib/mock-data"

interface PlayerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  player?: Player
  onSave: (player: Partial<Player>) => void
}

export function PlayerDialog({ open, onOpenChange, player, onSave }: PlayerDialogProps) {
  const [formData, setFormData] = useState<Partial<Player>>(
    player || {
      name: "",
      teamId: "",
      jerseyNumber: 1,
      position: "Tiền đạo",
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      isGoalkeeper: false,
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
            <DialogTitle>{player ? "Chỉnh sửa cầu thủ" : "Thêm cầu thủ mới"}</DialogTitle>
            <DialogDescription>
              {player ? "Cập nhật thông tin cầu thủ" : "Nhập thông tin cầu thủ mới"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Tên cầu thủ</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="team">Đội bóng</Label>
              <Select value={formData.teamId} onValueChange={(value) => setFormData({ ...formData, teamId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn đội bóng" />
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
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="jerseyNumber">Số áo</Label>
                <Input
                  id="jerseyNumber"
                  type="number"
                  min="1"
                  max="99"
                  value={formData.jerseyNumber}
                  onChange={(e) => setFormData({ ...formData, jerseyNumber: Number.parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="position">Vị trí</Label>
                <Select
                  value={formData.position}
                  onValueChange={(value) => setFormData({ ...formData, position: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Thủ môn">Thủ môn</SelectItem>
                    <SelectItem value="Hậu vệ">Hậu vệ</SelectItem>
                    <SelectItem value="Tiền vệ">Tiền vệ</SelectItem>
                    <SelectItem value="Tiền đạo">Tiền đạo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="goals">Bàn thắng</Label>
                <Input
                  id="goals"
                  type="number"
                  min="0"
                  value={formData.goals}
                  onChange={(e) => setFormData({ ...formData, goals: Number.parseInt(e.target.value) })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="assists">Kiến tạo</Label>
                <Input
                  id="assists"
                  type="number"
                  min="0"
                  value={formData.assists}
                  onChange={(e) => setFormData({ ...formData, assists: Number.parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="yellowCards">Thẻ vàng</Label>
                <Input
                  id="yellowCards"
                  type="number"
                  min="0"
                  value={formData.yellowCards}
                  onChange={(e) => setFormData({ ...formData, yellowCards: Number.parseInt(e.target.value) })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="redCards">Thẻ đỏ</Label>
                <Input
                  id="redCards"
                  type="number"
                  min="0"
                  value={formData.redCards}
                  onChange={(e) => setFormData({ ...formData, redCards: Number.parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isGoalkeeper"
                checked={formData.isGoalkeeper}
                onCheckedChange={(checked) => setFormData({ ...formData, isGoalkeeper: checked as boolean })}
              />
              <Label htmlFor="isGoalkeeper" className="cursor-pointer">
                Là thủ môn chính
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit">{player ? "Cập nhật" : "Thêm mới"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
