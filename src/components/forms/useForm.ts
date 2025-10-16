"use client"

import { useForm as useReactHookForm, type UseFormProps, type FieldValues } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

interface UseFormOptions<T extends FieldValues> extends Omit<UseFormProps<T>, "resolver"> {
  schema?: z.ZodSchema<T>
}

export function useForm<T extends FieldValues>({
  schema,
  ...formProps
}: UseFormOptions<T>) {
  const methods = useReactHookForm<T>({
    resolver: schema ? zodResolver(schema) : undefined,
    mode: "onChange",
    ...formProps,
  })

  return methods
}
