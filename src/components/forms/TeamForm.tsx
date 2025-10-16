"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createTeamSchema, updateTeamSchema, type CreateTeamInput, type UpdateTeamInput } from "@/src/schemas/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGroups } from "@/src/hooks/useApi"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"

interface TeamFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  editingTeam?: {
    id: number
    group_id: number
    name: string
    type: "class" | "lecturer" | "guest"
    description: string
    logo_url: string
  }
}

// Use exact values from the Python enum TeamType
const teamTypes = [
  { value: "class", label: "Lớp" },
  { value: "lecturer", label: "Giảng viên" },
  { value: "guest", label: "Đội khách mời" },
]

export function TeamForm({ onSuccess, onCancel, editingTeam }: TeamFormProps) {
  const { data: groupsResponse } = useGroups()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const isEditing = !!editingTeam
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreateTeamInput>({
    resolver: zodResolver(isEditing ? updateTeamSchema : createTeamSchema),
    defaultValues: {
      group_id: editingTeam?.group_id || 0,
      name: editingTeam?.name || "",
      type: editingTeam?.type || "class",
      description: editingTeam?.description || "",
      logo_url: editingTeam?.logo_url || "",
    },
  })

  const selectedGroupId = watch("group_id")

  // Available groups for selection
  const groups = groupsResponse?.data || []

  useEffect(() => {
    if (editingTeam) {
      setValue("group_id", editingTeam.group_id)
      setValue("name", editingTeam.name)
      setValue("type", editingTeam.type)
      setValue("description", editingTeam.description)
      setValue("logo_url", editingTeam.logo_url)
    }
  }, [editingTeam, setValue])

  const onSubmit = async (data: CreateTeamInput) => {
    setIsSubmitting(true)
    try {
      // Try sending the enum name directly as a string
      const processedData = {
        ...data,
        // Send the enum name directly (CLASS, LECTURER, GUEST)
        type: data.type === "class" ? "CLASS" :
              data.type === "lecturer" ? "LECTURER" :
              data.type === "guest" ? "GUEST" : data.type
      }
      
      console.log("Sending team data:", JSON.stringify(processedData, null, 2));
      
      if (isEditing && editingTeam) {
        // Direct fetch for update to ensure correct format
        const response = await fetch(`https://live-code-be.ript.vn/api/v1/teams-tournament/${editingTeam.id}`, {
          method: 'PUT',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...processedData,
            id: editingTeam.id,
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to update team');
        }
        
        toast.success("Cập nhật đội bóng thành công!");
      } else {
        // Direct fetch for create to ensure correct format
        const response = await fetch('https://live-code-be.ript.vn/api/v1/teams-tournament', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(processedData)
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to create team');
        }
        
        toast.success("Tạo đội bóng thành công!");
      }
      
      reset()
      onSuccess?.()
    } catch (error) {
      console.error("Failed to save team:", error);
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra");
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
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

      <div className="space-y-2">
        <Label htmlFor="name">Tên đội *</Label>
        <Input
          id="name"
          placeholder="Ví dụ: Lớp CNTT K18"
          {...register("name")}
          className={errors.name ? "border-destructive" : ""}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Loại đội *</Label>
        <Select
          value={watch("type")}
          onValueChange={(value) => setValue("type", value as "class" | "lecturer" | "guest")}
        >
          <SelectTrigger className={errors.type ? "border-destructive" : ""}>
            <SelectValue placeholder="Chọn loại đội" />
          </SelectTrigger>
          <SelectContent>
            {teamTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.type && (
          <p className="text-sm text-destructive">{errors.type.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Mô tả</Label>
        <Textarea
          id="description"
          placeholder="Mô tả về đội bóng (tùy chọn)"
          {...register("description")}
          className={errors.description ? "border-destructive" : ""}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="logo_url">URL Logo</Label>
        <Input
          id="logo_url"
          type="url"
          placeholder="https://example.com/logo.png"
          {...register("logo_url")}
          className={errors.logo_url ? "border-destructive" : ""}
        />
        {errors.logo_url && (
          <p className="text-sm text-destructive">{errors.logo_url.message}</p>
        )}
      </div>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Hủy
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting 
            ? (isEditing ? "Đang cập nhật..." : "Đang tạo...") 
            : (isEditing ? "Cập nhật đội" : "Tạo đội")
          }
        </Button>
      </div>
    </form>
  )
}
