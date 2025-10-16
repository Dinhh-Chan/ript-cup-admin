"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createMatchSchema, updateMatchSchema, type CreateMatchInput, type UpdateMatchInput } from "@/src/schemas/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGroups, useTeams } from "@/src/hooks/useApi"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"

interface MatchFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  editingMatch?: {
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
  }
}

// Match status options
const matchStatuses = [
  { value: "upcoming", label: "Sắp diễn ra" },
  { value: "in_progress", label: "Đang diễn ra" },
  { value: "completed", label: "Đã hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
]

// Common match stages
const matchStages = [
  "Vòng bảng",
  "Vòng 1/8",
  "Vòng 1/4", 
  "Vòng 1/2",
  "Chung kết",
  "Tranh hạng ba"
]

export function MatchForm({ onSuccess, onCancel, editingMatch }: MatchFormProps) {
  const { data: groupsResponse } = useGroups()
  const { data: teamsResponse } = useTeams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const isEditing = !!editingMatch
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreateMatchInput>({
    resolver: zodResolver(isEditing ? updateMatchSchema : createMatchSchema),
    defaultValues: {
      group_id: editingMatch?.group_id || 0,
      team1_id: editingMatch?.team1_id || 0,
      team2_id: editingMatch?.team2_id || 0,
      stage: editingMatch?.stage || "",
      date: editingMatch?.date || "",
      time: editingMatch?.time || "",
      location: editingMatch?.location || "",
      score1: editingMatch?.score1 || 0,
      score2: editingMatch?.score2 || 0,
      winner_id: editingMatch?.winner_id || 0,
      penalty1: editingMatch?.penalty1 || 0,
      penalty2: editingMatch?.penalty2 || 0,
      status: editingMatch?.status || "upcoming",
    },
  })

  const selectedGroupId = watch("group_id")
  const selectedTeam1Id = watch("team1_id")
  const selectedTeam2Id = watch("team2_id")

  // Available groups and teams for selection
  const groups = groupsResponse?.data || []
  const teams = teamsResponse?.data || []
  
  // Filter teams by selected group
  const availableTeams = selectedGroupId ? teams.filter((team: any) => team.group_id === selectedGroupId) : teams

  useEffect(() => {
    if (editingMatch) {
      setValue("group_id", editingMatch.group_id)
      setValue("team1_id", editingMatch.team1_id)
      setValue("team2_id", editingMatch.team2_id)
      setValue("stage", editingMatch.stage)
      setValue("date", editingMatch.date)
      setValue("time", editingMatch.time)
      setValue("location", editingMatch.location)
      setValue("score1", editingMatch.score1)
      setValue("score2", editingMatch.score2)
      setValue("winner_id", editingMatch.winner_id)
      setValue("penalty1", editingMatch.penalty1)
      setValue("penalty2", editingMatch.penalty2)
      setValue("status", editingMatch.status)
    }
  }, [editingMatch, setValue])

  const onSubmit = async (data: CreateMatchInput) => {
    setIsSubmitting(true)
    try {
      // Ensure team1_id and team2_id are different
      if (data.team1_id === data.team2_id) {
        toast.error("Đội 1 và đội 2 phải khác nhau!")
        setIsSubmitting(false)
        return
      }
      
      console.log("Sending match data:", JSON.stringify(data, null, 2));
      
      if (isEditing && editingMatch) {
        // Direct fetch for update to ensure correct format
        const response = await fetch(`https://live-code-be.ript.vn/api/v1/matches/${editingMatch.id}`, {
          method: 'PUT',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...data,
            id: editingMatch.id,
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to update match');
        }
        
        toast.success("Cập nhật trận đấu thành công!");
      } else {
        // Direct fetch for create to ensure correct format
        const response = await fetch('https://live-code-be.ript.vn/api/v1/matches', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data)
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to create match');
        }
        
        toast.success("Tạo trận đấu thành công!");
      }
      
      reset()
      onSuccess?.()
    } catch (error) {
      console.error("Failed to save match:", error);
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra");
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[600px] overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Group Selection */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="group_id">Bảng đấu *</Label>
          <Select
            value={selectedGroupId.toString()}
            onValueChange={(value) => setValue("group_id", parseInt(value))}
          >
            <SelectTrigger className={errors.group_id ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn bảng đấu" />
            </SelectTrigger>
            <SelectContent>
              {groups.map((group) => (
                <SelectItem key={group.id} value={group.id.toString()}>
                  Bảng {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.group_id && (
            <p className="text-sm text-destructive">{errors.group_id.message}</p>
          )}
        </div>

        {/* Team 1 Selection */}
        <div className="space-y-2">
          <Label htmlFor="team1_id">Đội 1 *</Label>
          <Select
            value={selectedTeam1Id.toString()}
            onValueChange={(value) => setValue("team1_id", parseInt(value))}
          >
            <SelectTrigger className={errors.team1_id ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn đội 1" />
            </SelectTrigger>
            <SelectContent>
              {availableTeams.map((team: any) => (
                <SelectItem key={team.id} value={team.id.toString()}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.team1_id && (
            <p className="text-sm text-destructive">{errors.team1_id.message}</p>
          )}
        </div>

        {/* Team 2 Selection */}
        <div className="space-y-2">
          <Label htmlFor="team2_id">Đội 2 *</Label>
          <Select
            value={selectedTeam2Id.toString()}
            onValueChange={(value) => setValue("team2_id", parseInt(value))}
          >
            <SelectTrigger className={errors.team2_id ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn đội 2" />
            </SelectTrigger>
            <SelectContent>
              {availableTeams.filter((team: any) => team.id !== selectedTeam1Id).map((team: any) => (
                <SelectItem key={team.id} value={team.id.toString()}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.team2_id && (
            <p className="text-sm text-destructive">{errors.team2_id.message}</p>
          )}
        </div>

        {/* Stage */}
        <div className="space-y-2">
          <Label htmlFor="stage">Giai đoạn *</Label>
          <Select
            value={watch("stage")}
            onValueChange={(value) => setValue("stage", value)}
          >
            <SelectTrigger className={errors.stage ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn giai đoạn" />
            </SelectTrigger>
            <SelectContent>
              {matchStages.map((stage) => (
                <SelectItem key={stage} value={stage}>
                  {stage}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.stage && (
            <p className="text-sm text-destructive">{errors.stage.message}</p>
          )}
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label htmlFor="status">Trạng thái *</Label>
          <Select
            value={watch("status")}
            onValueChange={(value) => setValue("status", value as "upcoming" | "in_progress" | "completed" | "cancelled")}
          >
            <SelectTrigger className={errors.status ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              {matchStatuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.status && (
            <p className="text-sm text-destructive">{errors.status.message}</p>
          )}
        </div>

        {/* Date */}
        <div className="space-y-2">
          <Label htmlFor="date">Ngày thi đấu *</Label>
          <Input
            id="date"
            type="date"
            {...register("date")}
            className={errors.date ? "border-destructive" : ""}
          />
          {errors.date && (
            <p className="text-sm text-destructive">{errors.date.message}</p>
          )}
        </div>

        {/* Time */}
        <div className="space-y-2">
          <Label htmlFor="time">Giờ thi đấu *</Label>
          <Input
            id="time"
            type="time"
            {...register("time")}
            className={errors.time ? "border-destructive" : ""}
          />
          {errors.time && (
            <p className="text-sm text-destructive">{errors.time.message}</p>
          )}
        </div>

        {/* Location */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="location">Địa điểm *</Label>
          <Input
            id="location"
            placeholder="Ví dụ: Sân vận động A"
            {...register("location")}
            className={errors.location ? "border-destructive" : ""}
          />
          {errors.location && (
            <p className="text-sm text-destructive">{errors.location.message}</p>
          )}
        </div>

        {/* Scores Section */}
        <div className="md:col-span-2">
          <h4 className="text-sm font-medium mb-3">Kết quả trận đấu</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Score 1 */}
            <div className="space-y-2">
              <Label htmlFor="score1">Tỷ số đội 1</Label>
              <Input
                id="score1"
                type="number"
                placeholder="0"
                {...register("score1", { valueAsNumber: true })}
                className={errors.score1 ? "border-destructive" : ""}
              />
              {errors.score1 && (
                <p className="text-sm text-destructive">{errors.score1.message}</p>
              )}
            </div>

            {/* Score 2 */}
            <div className="space-y-2">
              <Label htmlFor="score2">Tỷ số đội 2</Label>
              <Input
                id="score2"
                type="number"
                placeholder="0"
                {...register("score2", { valueAsNumber: true })}
                className={errors.score2 ? "border-destructive" : ""}
              />
              {errors.score2 && (
                <p className="text-sm text-destructive">{errors.score2.message}</p>
              )}
            </div>

            {/* Penalty 1 */}
            <div className="space-y-2">
              <Label htmlFor="penalty1">Penalty đội 1</Label>
              <Input
                id="penalty1"
                type="number"
                placeholder="0"
                {...register("penalty1", { valueAsNumber: true })}
                className={errors.penalty1 ? "border-destructive" : ""}
              />
              {errors.penalty1 && (
                <p className="text-sm text-destructive">{errors.penalty1.message}</p>
              )}
            </div>

            {/* Penalty 2 */}
            <div className="space-y-2">
              <Label htmlFor="penalty2">Penalty đội 2</Label>
              <Input
                id="penalty2"
                type="number"
                placeholder="0"
                {...register("penalty2", { valueAsNumber: true })}
                className={errors.penalty2 ? "border-destructive" : ""}
              />
              {errors.penalty2 && (
                <p className="text-sm text-destructive">{errors.penalty2.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Winner Selection */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="winner_id">Đội thắng</Label>
          <Select
            value={watch("winner_id")?.toString() || ""}
            onValueChange={(value) => setValue("winner_id", parseInt(value))}
          >
            <SelectTrigger className={errors.winner_id ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn đội thắng (tùy chọn)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Chưa xác định</SelectItem>
              {availableTeams.map((team: any) => (
                <SelectItem key={team.id} value={team.id.toString()}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.winner_id && (
            <p className="text-sm text-destructive">{errors.winner_id.message}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2 justify-end pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Hủy
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting 
            ? (isEditing ? "Đang cập nhật..." : "Đang tạo...") 
            : (isEditing ? "Cập nhật trận đấu" : "Tạo trận đấu")
          }
        </Button>
      </div>
    </form>
  )
}
