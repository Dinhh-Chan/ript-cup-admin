"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createTeamSchema, updateTeamSchema, type CreateTeamInput, type UpdateTeamInput } from "@/src/schemas/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGroups, useTeam } from "@/src/hooks/useApi"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import { LoadingSpinner } from "@/src/components/common/LoadingSpinner"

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
  
  // Fetch team details if editing
  const { data: teamDetailsResponse, isLoading: isLoadingTeam } = useTeam(
    editingTeam?.id || 0
  )
  
  // Get team details from API or props
  const teamDetails = teamDetailsResponse?.data || editingTeam
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreateTeamInput | UpdateTeamInput>({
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
  const selectedType = watch("type")

  // Available groups for selection
  const groups = groupsResponse?.data || []

  // Update form when team details are loaded
  useEffect(() => {
    if (teamDetails) {
      console.log("Setting form values from team details:", teamDetails)
      setValue("group_id", teamDetails.group_id)
      setValue("name", teamDetails.name)
      
      // Convert backend enum to frontend value
      let teamType = teamDetails.type.toLowerCase()
      if (teamType === "class" || teamType === "lecturer" || teamType === "guest") {
        setValue("type", teamType as "class" | "lecturer" | "guest")
      } else {
        // Handle case when backend returns uppercase enum names
        if (teamType === "CLASS" || teamType === "LECTURER" || teamType === "GUEST") {
          const normalizedType = teamType.toLowerCase() as "class" | "lecturer" | "guest"
          setValue("type", normalizedType)
        }
      }
      
      setValue("description", teamDetails.description || "")
      setValue("logo_url", teamDetails.logo_url || "")
    }
  }, [teamDetails, setValue])

  const onSubmit = async (data: CreateTeamInput | UpdateTeamInput) => {
    console.log("Form submitted with data:", data);
    console.log("Is editing:", isEditing);
    console.log("Editing team:", editingTeam);
    
    setIsSubmitting(true)
    try {
      // Convert type to uppercase for backend enum
      const processedData = {
        ...data,
        // Send the enum name directly (CLASS, LECTURER, GUEST)
        type: data.type === "class" ? "CLASS" :
              data.type === "lecturer" ? "LECTURER" :
              data.type === "guest" ? "GUEST" : data.type
      }
      
      console.log("Processed team data:", JSON.stringify(processedData, null, 2));
      
      if (isEditing && editingTeam) {
        // Add ID for update
        const updateData = {
          ...processedData,
          id: editingTeam.id,
        };
        
        console.log("EDITING MODE ACTIVE - Sending PUT request with data:", JSON.stringify(updateData, null, 2));
        
        try {
          // Use direct fetch for update
          const response = await fetch(`https://live-code-be.ript.vn/api/v1/teams-tournament`, {
            method: 'PUT',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData)
          });
          
          console.log("PUT response status:", response.status);
          
          if (!response.ok) {
            const errorData = await response.json();
            console.error("Update team error:", errorData);
            throw new Error(errorData.detail || errorData.message || 'Failed to update team');
          }
          
          const result = await response.json();
          console.log("Update team success:", result);
          toast.success("Cập nhật đội bóng thành công!");
          
          // Call success callback
          console.log("Calling onSuccess callback after update");
          reset();
          if (onSuccess) {
            onSuccess();
          }
        } catch (error) {
          console.error("Error during PUT request:", error);
          toast.error("Lỗi khi gửi yêu cầu cập nhật: " + (error instanceof Error ? error.message : String(error)));
        }
      } else {
        // Direct fetch for create
        console.log("Sending POST request with data:", JSON.stringify(processedData, null, 2));
        
        const response = await fetch('https://live-code-be.ript.vn/api/v1/teams-tournament', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(processedData)
        });
        
        console.log("POST response status:", response.status);
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error("Create team error:", errorData);
          throw new Error(errorData.detail || errorData.message || 'Failed to create team');
        }
        
        const result = await response.json();
        console.log("Create team success:", result);
        toast.success("Tạo đội bóng thành công!");
        
        // Call success callback
        console.log("Calling onSuccess callback after create");
        reset();
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error("Failed to save team:", error);
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra");
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show loading spinner while fetching team details
  if (isEditing && isLoadingTeam) {
    return (
      <div className="flex justify-center items-center p-8">
        <LoadingSpinner size="lg" text="Đang tải thông tin đội bóng..." />
      </div>
    )
  }

  const formSubmitHandler = handleSubmit((data) => {
    console.log("Form submitted through handleSubmit");
    onSubmit(data);
  });

  return (
    <form 
      onSubmit={(e) => {
        console.log("Form onSubmit event triggered");
        formSubmitHandler(e);
      }} 
      className="space-y-4"
    >
      <div className="space-y-2">
        <Label htmlFor="group_id">Bảng đấu *</Label>
        <Select
          value={selectedGroupId ? selectedGroupId.toString() : ""}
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
          value={selectedType || ""}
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
        <Button 
          type="submit" 
          disabled={isSubmitting}
          onClick={() => {
            console.log("Submit button clicked");
            // Button click event is just for logging, form submission is handled by onSubmit
          }}
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
              {isEditing ? "Đang cập nhật..." : "Đang tạo..."}
            </div>
          ) : (
            isEditing ? "Cập nhật đội" : "Tạo đội"
          )}
        </Button>
      </div>
    </form>
  )
}
