"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createRankingSchema, updateRankingSchema, type CreateRankingInput, type UpdateRankingInput } from "@/src/schemas/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGroups, useTeams } from "@/src/hooks/useApi"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"

interface RankingFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  editingRanking?: {
    id: number
    group_id: number
    team_id: number
    points: number
    goals_for: number
    goals_against: number
    goal_difference: number
    matches_played: number
  }
}

export function RankingForm({ onSuccess, onCancel, editingRanking }: RankingFormProps) {
  const isEditing = !!editingRanking
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch groups and teams data
  const { data: groupsResponse } = useGroups()
  const { data: teamsResponse } = useTeams()

  const groups = groupsResponse?.data || []
  const teams = teamsResponse?.data || []

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<CreateRankingInput | UpdateRankingInput>({
    resolver: zodResolver(isEditing ? updateRankingSchema : createRankingSchema),
    defaultValues: isEditing
      ? {
          id: editingRanking.id,
          group_id: editingRanking.group_id,
          team_id: editingRanking.team_id,
          points: editingRanking.points,
          goals_for: editingRanking.goals_for,
          goals_against: editingRanking.goals_against,
          goal_difference: editingRanking.goal_difference,
          matches_played: editingRanking.matches_played,
        }
      : {
          group_id: undefined,
          team_id: undefined,
          points: 0,
          goals_for: 0,
          goals_against: 0,
          goal_difference: 0,
          matches_played: 0,
        },
  })

  const selectedGroupId = watch("group_id")
  const selectedTeamId = watch("team_id")
  const goalsFor = watch("goals_for") || 0
  const goalsAgainst = watch("goals_against") || 0

  // Filter teams by selected group
  const availableTeams = selectedGroupId 
    ? teams.filter(team => team.group_id === selectedGroupId)
    : teams

  // Calculate goal difference automatically
  useEffect(() => {
    const goalDiff = goalsFor - goalsAgainst
    setValue("goal_difference", goalDiff)
  }, [goalsFor, goalsAgainst, setValue])

  // Reset team selection when group changes
  useEffect(() => {
    if (selectedGroupId && selectedTeamId) {
      const isTeamInGroup = availableTeams.some(t => t.id === selectedTeamId)
      if (!isTeamInGroup) {
        setValue("team_id", undefined as any)
      }
    }
  }, [selectedGroupId, availableTeams, selectedTeamId, setValue])

  const onSubmit = async (data: CreateRankingInput | UpdateRankingInput) => {
    setIsSubmitting(true)
    try {
      const url = isEditing ? "/rankings" : "/rankings"
      const method = isEditing ? "PUT" : "POST"

      console.log("Submitting ranking data:", data)

      const response = await fetch(`https://live-code-be.ript.vn/api/v1${url}`, {
        method,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log("Ranking operation successful:", result)

      toast.success(isEditing ? "Cập nhật bảng xếp hạng thành công!" : "Tạo bảng xếp hạng thành công!")
      reset()
      onSuccess?.()
    } catch (error) {
      console.error("Ranking operation failed:", error)
      toast.error(isEditing ? "Có lỗi khi cập nhật bảng xếp hạng" : "Có lỗi khi tạo bảng xếp hạng")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="group_id">Bảng đấu *</Label>
        <Select onValueChange={(value) => setValue("group_id", parseInt(value))} value={selectedGroupId?.toString() || ""}>
          <SelectTrigger className={errors.group_id ? "border-destructive" : ""}>
            <SelectValue placeholder="Chọn bảng đấu" />
          </SelectTrigger>
          <SelectContent>
            {groups.map((group) => (
              <SelectItem key={group.id} value={group.id.toString()}>
                Bảng {group.name}
                {group.description && ` - ${group.description}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.group_id && <p className="text-sm text-destructive">{errors.group_id.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="team_id">Đội bóng *</Label>
        <Select 
          onValueChange={(value) => setValue("team_id", parseInt(value))} 
          value={selectedTeamId?.toString() || ""}
          disabled={!selectedGroupId}
        >
          <SelectTrigger className={errors.team_id ? "border-destructive" : ""}>
            <SelectValue placeholder={selectedGroupId ? "Chọn đội bóng" : "Chọn bảng đấu trước"} />
          </SelectTrigger>
          <SelectContent>
            {availableTeams.map((team) => (
              <SelectItem key={team.id} value={team.id.toString()}>
                {team.name} ({team.type === "class" ? "Lớp" : team.type === "lecturer" ? "Giảng viên" : "Khách"})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.team_id && <p className="text-sm text-destructive">{errors.team_id.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="points">Điểm số</Label>
          <Input
            id="points"
            type="number"
            placeholder="0"
            {...register("points", { valueAsNumber: true })}
            className={errors.points ? "border-destructive" : ""}
          />
          {errors.points && <p className="text-sm text-destructive">{errors.points.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="matches_played">Số trận đã thi đấu</Label>
          <Input
            id="matches_played"
            type="number"
            placeholder="0"
            {...register("matches_played", { valueAsNumber: true })}
            className={errors.matches_played ? "border-destructive" : ""}
          />
          {errors.matches_played && <p className="text-sm text-destructive">{errors.matches_played.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="goals_for">Bàn thắng</Label>
          <Input
            id="goals_for"
            type="number"
            placeholder="0"
            {...register("goals_for", { valueAsNumber: true })}
            className={errors.goals_for ? "border-destructive" : ""}
          />
          {errors.goals_for && <p className="text-sm text-destructive">{errors.goals_for.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="goals_against">Bàn thua</Label>
          <Input
            id="goals_against"
            type="number"
            placeholder="0"
            {...register("goals_against", { valueAsNumber: true })}
            className={errors.goals_against ? "border-destructive" : ""}
          />
          {errors.goals_against && <p className="text-sm text-destructive">{errors.goals_against.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="goal_difference">Hiệu số bàn thắng</Label>
        <Input
          id="goal_difference"
          type="number"
          placeholder="0"
          {...register("goal_difference", { valueAsNumber: true })}
          className={errors.goal_difference ? "border-destructive" : ""}
          readOnly
        />
        <p className="text-xs text-muted-foreground">Tự động tính: Bàn thắng - Bàn thua</p>
        {errors.goal_difference && <p className="text-sm text-destructive">{errors.goal_difference.message}</p>}
      </div>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Hủy
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (isEditing ? "Đang cập nhật..." : "Đang tạo...") : (isEditing ? "Cập nhật" : "Tạo bảng xếp hạng")}
        </Button>
      </div>
    </form>
  )
}
