"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createPlayerSchema, updatePlayerSchema, type CreatePlayerInput, type UpdatePlayerInput } from "@/src/schemas/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTeams } from "@/src/hooks/useApi"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"

interface PlayerFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  editingPlayer?: {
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
  }
}

// Player position options
const playerPositions = [
  { value: "starter", label: "Đá chính" },
  { value: "substitute", label: "Dự bị" },
]

// Common player roles
const playerRoles = [
  "Thủ môn",
  "Hậu vệ",
  "Trung vệ", 
  "Tiền vệ",
  "Tiền đạo",
  "Cầu thủ đa năng"
]

export function PlayerForm({ onSuccess, onCancel, editingPlayer }: PlayerFormProps) {
  const { data: teamsResponse } = useTeams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const isEditing = !!editingPlayer
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreatePlayerInput>({
    resolver: zodResolver(isEditing ? updatePlayerSchema : createPlayerSchema),
    defaultValues: {
      team_id: editingPlayer?.team_id || 0,
      student_code: editingPlayer?.student_code || "",
      name: editingPlayer?.name || "",
      date_of_birth: editingPlayer?.date_of_birth || "",
      phone_number: editingPlayer?.phone_number || "",
      height: editingPlayer?.height || 0,
      weight: editingPlayer?.weight || 0,
      position: editingPlayer?.position || "starter",
      role: editingPlayer?.role || "",
      goals: editingPlayer?.goals || 0,
      clean_sheets: editingPlayer?.clean_sheets || 0,
      yellow_cards: editingPlayer?.yellow_cards || 0,
      red_cards: editingPlayer?.red_cards || 0,
    },
  })

  const selectedTeamId = watch("team_id")

  // Available teams for selection
  const teams = teamsResponse?.data || []

  useEffect(() => {
    if (editingPlayer) {
      setValue("team_id", editingPlayer.team_id)
      setValue("student_code", editingPlayer.student_code)
      setValue("name", editingPlayer.name)
      setValue("date_of_birth", editingPlayer.date_of_birth)
      setValue("phone_number", editingPlayer.phone_number)
      setValue("height", editingPlayer.height)
      setValue("weight", editingPlayer.weight)
      setValue("position", editingPlayer.position)
      setValue("role", editingPlayer.role)
      setValue("goals", editingPlayer.goals)
      setValue("clean_sheets", editingPlayer.clean_sheets)
      setValue("yellow_cards", editingPlayer.yellow_cards)
      setValue("red_cards", editingPlayer.red_cards)
    }
  }, [editingPlayer, setValue])

  const onSubmit = async (data: CreatePlayerInput) => {
    setIsSubmitting(true)
    try {
      // Ensure position is sent as string, not enum object
      const processedData = {
        ...data,
        position: data.position as string
      }
      
      console.log("Sending player data:", JSON.stringify(processedData, null, 2));
      
      if (isEditing && editingPlayer) {
        // Direct fetch for update to ensure correct format
        const response = await fetch(`https://live-code-be.ript.vn/api/v1/players/${editingPlayer.id}`, {
          method: 'PUT',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...processedData,
            id: editingPlayer.id,
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to update player');
        }
        
        toast.success("Cập nhật cầu thủ thành công!");
      } else {
        // Direct fetch for create to ensure correct format
        const response = await fetch('https://live-code-be.ript.vn/api/v1/players', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(processedData)
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to create player');
        }
        
        toast.success("Tạo cầu thủ thành công!");
      }
      
      reset()
      onSuccess?.()
    } catch (error) {
      console.error("Failed to save player:", error);
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra");
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[600px] overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Team Selection */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="team_id">Đội bóng *</Label>
          <Select
            value={selectedTeamId.toString()}
            onValueChange={(value) => setValue("team_id", parseInt(value))}
          >
            <SelectTrigger className={errors.team_id ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn đội bóng" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((team) => (
                <SelectItem key={team.id} value={team.id.toString()}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.team_id && (
            <p className="text-sm text-destructive">{errors.team_id.message}</p>
          )}
        </div>

        {/* Student Code */}
        <div className="space-y-2">
          <Label htmlFor="student_code">Mã sinh viên *</Label>
          <Input
            id="student_code"
            placeholder="Ví dụ: 1234567890"
            {...register("student_code")}
            className={errors.student_code ? "border-destructive" : ""}
          />
          {errors.student_code && (
            <p className="text-sm text-destructive">{errors.student_code.message}</p>
          )}
        </div>

        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Tên cầu thủ *</Label>
          <Input
            id="name"
            placeholder="Ví dụ: Nguyễn Văn A"
            {...register("name")}
            className={errors.name ? "border-destructive" : ""}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        {/* Date of Birth */}
        <div className="space-y-2">
          <Label htmlFor="date_of_birth">Ngày sinh *</Label>
          <Input
            id="date_of_birth"
            type="date"
            {...register("date_of_birth")}
            className={errors.date_of_birth ? "border-destructive" : ""}
          />
          {errors.date_of_birth && (
            <p className="text-sm text-destructive">{errors.date_of_birth.message}</p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-2">
          <Label htmlFor="phone_number">Số điện thoại *</Label>
          <Input
            id="phone_number"
            placeholder="Ví dụ: 0123456789"
            {...register("phone_number")}
            className={errors.phone_number ? "border-destructive" : ""}
          />
          {errors.phone_number && (
            <p className="text-sm text-destructive">{errors.phone_number.message}</p>
          )}
        </div>

        {/* Height */}
        <div className="space-y-2">
          <Label htmlFor="height">Chiều cao (cm) *</Label>
          <Input
            id="height"
            type="number"
            placeholder="Ví dụ: 175"
            {...register("height", { valueAsNumber: true })}
            className={errors.height ? "border-destructive" : ""}
          />
          {errors.height && (
            <p className="text-sm text-destructive">{errors.height.message}</p>
          )}
        </div>

        {/* Weight */}
        <div className="space-y-2">
          <Label htmlFor="weight">Cân nặng (kg) *</Label>
          <Input
            id="weight"
            type="number"
            placeholder="Ví dụ: 70"
            {...register("weight", { valueAsNumber: true })}
            className={errors.weight ? "border-destructive" : ""}
          />
          {errors.weight && (
            <p className="text-sm text-destructive">{errors.weight.message}</p>
          )}
        </div>

        {/* Position */}
        <div className="space-y-2">
          <Label htmlFor="position">Vị trí *</Label>
          <Select
            value={watch("position")}
            onValueChange={(value) => setValue("position", value as "starter" | "substitute")}
          >
            <SelectTrigger className={errors.position ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn vị trí" />
            </SelectTrigger>
            <SelectContent>
              {playerPositions.map((position) => (
                <SelectItem key={position.value} value={position.value}>
                  {position.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.position && (
            <p className="text-sm text-destructive">{errors.position.message}</p>
          )}
        </div>

        {/* Role */}
        <div className="space-y-2">
          <Label htmlFor="role">Vai trò *</Label>
          <Select
            value={watch("role")}
            onValueChange={(value) => setValue("role", value)}
          >
            <SelectTrigger className={errors.role ? "border-destructive" : ""}>
              <SelectValue placeholder="Chọn vai trò" />
            </SelectTrigger>
            <SelectContent>
              {playerRoles.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.role && (
            <p className="text-sm text-destructive">{errors.role.message}</p>
          )}
        </div>

        {/* Stats Section */}
        <div className="md:col-span-2">
          <h4 className="text-sm font-medium mb-3">Thống kê</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Goals */}
            <div className="space-y-2">
              <Label htmlFor="goals">Bàn thắng</Label>
              <Input
                id="goals"
                type="number"
                placeholder="0"
                {...register("goals", { valueAsNumber: true })}
                className={errors.goals ? "border-destructive" : ""}
              />
              {errors.goals && (
                <p className="text-sm text-destructive">{errors.goals.message}</p>
              )}
            </div>

            {/* Clean Sheets */}
            <div className="space-y-2">
              <Label htmlFor="clean_sheets">Trận sạch lưới</Label>
              <Input
                id="clean_sheets"
                type="number"
                placeholder="0"
                {...register("clean_sheets", { valueAsNumber: true })}
                className={errors.clean_sheets ? "border-destructive" : ""}
              />
              {errors.clean_sheets && (
                <p className="text-sm text-destructive">{errors.clean_sheets.message}</p>
              )}
            </div>

            {/* Yellow Cards */}
            <div className="space-y-2">
              <Label htmlFor="yellow_cards">Thẻ vàng</Label>
              <Input
                id="yellow_cards"
                type="number"
                placeholder="0"
                {...register("yellow_cards", { valueAsNumber: true })}
                className={errors.yellow_cards ? "border-destructive" : ""}
              />
              {errors.yellow_cards && (
                <p className="text-sm text-destructive">{errors.yellow_cards.message}</p>
              )}
            </div>

            {/* Red Cards */}
            <div className="space-y-2">
              <Label htmlFor="red_cards">Thẻ đỏ</Label>
              <Input
                id="red_cards"
                type="number"
                placeholder="0"
                {...register("red_cards", { valueAsNumber: true })}
                className={errors.red_cards ? "border-destructive" : ""}
              />
              {errors.red_cards && (
                <p className="text-sm text-destructive">{errors.red_cards.message}</p>
              )}
            </div>
          </div>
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
            : (isEditing ? "Cập nhật cầu thủ" : "Tạo cầu thủ")
          }
        </Button>
      </div>
    </form>
  )
}
