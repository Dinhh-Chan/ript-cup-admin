import * as React from "react"
import { cn } from "@/lib/utils"

export interface ErrorMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {}

const ErrorMessage = React.forwardRef<HTMLParagraphElement, ErrorMessageProps>(
  ({ className, ...props }, ref) => {
    return (
      <p
        ref={ref}
        className={cn("text-sm font-medium text-destructive", className)}
        {...props}
      />
    )
  }
)
ErrorMessage.displayName = "ErrorMessage"

export { ErrorMessage }
