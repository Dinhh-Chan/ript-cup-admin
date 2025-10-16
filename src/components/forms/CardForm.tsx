"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createCardSchema, updateCardSchema, type CreateCardInput, type UpdateCardInput } from "@/src/schemas/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMatches, usePlayers } from "@/src/hooks/useApi"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"

interface CardFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  editingCard?: {
    id: number
    match_id: number
    player_id: number
    type: "yellow" | "red"
    time: number
  }
}

export function CardForm({ onSuccess, onCancel, editingCard }: CardFormProps) {
  const isEditing = !!editingCard
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch matches and players data
  const { data: matchesResponse } = useMatches()
  const { data: playersResponse } = usePlayers()

  const matches = matchesResponse?.data || []
  const players = playersResponse?.data || []

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<CreateCardInput | UpdateCardInput>({
    resolver: zodResolver(isEditing ? updateCardSchema : createCardSchema),
    defaultValues: isEditing
      ? {
          id: editingCard.id,
          match_id: editingCard.match_id,
          player_id: editingCard.player_id,
          type: editingCard.type,
          time: editingCard.time,
        }
      : {
          match_id: undefined,
          player_id: undefined,
          type: undefined,
          time: 0,
        },
  })

  const selectedMatchId = watch("match_id")
  const selectedPlayerId = watch("player_id")

  // Filter players by selected match
  const availablePlayers = selectedMatchId 
    ? players.filter(player => {
        const match = matches.find(m => m.id === selectedMatchId)
        if (!match) return false
        return player.team_id === match.team1_id || player.team_id === match.team2_id
      })
    : players

  // Reset player selection when match changes
  useEffect(() => {
    if (selectedMatchId && selectedPlayerId) {
      const isPlayerInMatch = availablePlayers.some(p => p.id === selectedPlayerId)
      if (!isPlayerInMatch) {
        setValue("player_id", undefined as any)
      }
    }
  }, [selectedMatchId, availablePlayers, selectedPlayerId, setValue])

  const onSubmit = async (data: CreateCardInput | UpdateCardInput) => {
    setIsSubmitting(true)
    try {
      const url = isEditing ? "/cards" : "/cards"
      const method = isEditing ? "PUT" : "POST"

      console.log("Submitting card data:", data)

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
      console.log("Card operation successful:", result)

      toast.success(isEditing ? "Cập nhật thẻ phạt thành công!" : "Tạo thẻ phạt thành công!")
      reset()
      onSuccess?.()
    } catch (error) {
      console.error("Card operation failed:", error)
      toast.error(isEditing ? "Có lỗi khi cập nhật thẻ phạt" : "Có lỗi khi tạo thẻ phạt")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="match_id">Trận đấu *</Label>
        <Select onValueChange={(value) => setValue("match_id", parseInt(value))} value={selectedMatchId?.toString() || ""}>
          <SelectTrigger className={errors.match_id ? "border-destructive" : ""}>
            <SelectValue placeholder="Chọn trận đấu" />
          </SelectTrigger>
          <SelectContent>
            {matches.map((match) => {
              const team1 = players.find(p => p.team_id === match.team1_id)
              const team2 = players.find(p => p.team_id === match.team2_id)
              const team1Name = team1 ? `Team ${match.team1_id}` : `Team ${match.team1_id}`
              const team2Name = team2 ? `Team ${match.team2_id}` : `Team ${match.team2_id}`
              
              return (
                <SelectItem key={match.id} value={match.id.toString()}>
                  {team1Name} vs {team2Name} - {match.date} {match.time}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
        {errors.match_id && <p className="text-sm text-destructive">{errors.match_id.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="player_id">Cầu thủ *</Label>
        <Select 
          onValueChange={(value) => setValue("player_id", parseInt(value))} 
          value={selectedPlayerId?.toString() || ""}
          disabled={!selectedMatchId}
        >
          <SelectTrigger className={errors.player_id ? "border-destructive" : ""}>
            <SelectValue placeholder={selectedMatchId ? "Chọn cầu thủ" : "Chọn trận đấu trước"} />
          </SelectTrigger>
          <SelectContent>
            {availablePlayers.map((player) => (
              <SelectItem key={player.id} value={player.id.toString()}>
                {player.name} ({player.student_code}) - Team {player.team_id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.player_id && <p className="text-sm text-destructive">{errors.player_id.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Loại thẻ *</Label>
        <Select onValueChange={(value) => setValue("type", value as "yellow" | "red")} value={watch("type") || ""}>
          <SelectTrigger className={errors.type ? "border-destructive" : ""}>
            <SelectValue placeholder="Chọn loại thẻ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="yellow">Thẻ vàng</SelectItem>
            <SelectItem value="red">Thẻ đỏ</SelectItem>
          </SelectContent>
        </Select>
        {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="time">Phút thi đấu *</Label>
        <Input
          id="time"
          type="number"
          placeholder="Ví dụ: 45"
          {...register("time", { valueAsNumber: true })}
          className={errors.time ? "border-destructive" : ""}
        />
        {errors.time && <p className="text-sm text-destructive">{errors.time.message}</p>}
      </div>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Hủy
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (isEditing ? "Đang cập nhật..." : "Đang tạo...") : (isEditing ? "Cập nhật" : "Tạo thẻ phạt")}
        </Button>
      </div>
    </form>
  )
}
