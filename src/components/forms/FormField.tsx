"use client"

import { forwardRef } from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ErrorMessage } from "@/components/ui/error-message"

interface BaseFieldProps {
  label?: string
  error?: string
  className?: string
  required?: boolean
}

interface InputFieldProps extends BaseFieldProps {
  type: "input"
  inputType?: "text" | "email" | "password" | "number" | "tel"
  placeholder?: string
}

interface TextareaFieldProps extends BaseFieldProps {
  type: "textarea"
  placeholder?: string
  rows?: number
}

interface SelectFieldProps extends BaseFieldProps {
  type: "select"
  placeholder?: string
  options: { value: string; label: string }[]
}

type FieldProps = InputFieldProps | TextareaFieldProps | SelectFieldProps

export const FormField = forwardRef<HTMLInputElement | HTMLTextAreaElement, FieldProps>(
  ({ type, label, error, className, required, ...props }, ref) => {
    const fieldId = `field-${Math.random().toString(36).substr(2, 9)}`

    const renderField = () => {
      switch (type) {
        case "input": {
          const inputProps = props as InputFieldProps
          return (
            <Input
              id={fieldId}
              ref={ref as React.Ref<HTMLInputElement>}
              type={inputProps.inputType || "text"}
              placeholder={inputProps.placeholder}
              className={cn(error && "border-destructive")}
              aria-invalid={!!error}
              aria-describedby={error ? `${fieldId}-error` : undefined}
            />
          )
        }
        case "textarea": {
          const textareaProps = props as TextareaFieldProps
          return (
            <Textarea
              id={fieldId}
              ref={ref as React.Ref<HTMLTextAreaElement>}
              placeholder={textareaProps.placeholder}
              rows={textareaProps.rows || 3}
              className={cn(error && "border-destructive")}
              aria-invalid={!!error}
              aria-describedby={error ? `${fieldId}-error` : undefined}
            />
          )
        }
        case "select": {
          const selectProps = props as SelectFieldProps
          return (
            <Select>
              <SelectTrigger className={cn(error && "border-destructive")}>
                <SelectValue placeholder={selectProps.placeholder} />
              </SelectTrigger>
              <SelectContent>
                {selectProps.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        }
        default:
          return null
      }
    }

    return (
      <div className={cn("space-y-2", className)}>
        {label && (
          <Label htmlFor={fieldId} className={cn(required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
        )}
        {renderField()}
        {error && (
          <ErrorMessage id={`${fieldId}-error`} className="text-sm text-destructive">
            {error}
          </ErrorMessage>
        )}
      </div>
    )
  }
)

FormField.displayName = "FormField"
