"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/common/shared/utils"
import {
  loaderVariants,
  loaderContainerVariants,
  type LoaderVariantProps,
  type LoaderContainerVariantProps,
} from "./Loader.styles"

export interface LoaderProps extends LoaderVariantProps {
  className?: string
  text?: string
  textPosition?: "right" | "bottom"
}

export interface LoaderContainerProps extends LoaderContainerVariantProps {
  className?: string
  children?: React.ReactNode
}

export const Loader = React.forwardRef<
  SVGSVGElement,
  LoaderProps
>(({ className, size, color, text, textPosition = "right", ...props }, ref) => {
  const loader = (
    <Loader2
      ref={ref}
      className={cn(loaderVariants({ size, color, className }))}
      {...props}
    />
  )

  if (!text) {
    return loader
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        textPosition === "bottom" ? "flex-col" : "flex-row"
      )}
    >
      {loader}
      <span className="text-sm">{text}</span>
    </div>
  )
})
Loader.displayName = "Loader"

export const LoaderContainer = React.forwardRef<
  HTMLDivElement,
  LoaderContainerProps
>(({ className, justify, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(loaderContainerVariants({ justify, className }))}
    {...props}
  >
    {children}
  </div>
))
LoaderContainer.displayName = "LoaderContainer"

export const InlineLoader = ({
  text = "Loading...", 
  size = "sm", 
  ...props 
}: Omit<LoaderProps, 'text'> & { text?: string }) => (
  <Loader size={size} text={text} {...props} />
)

export const CenteredLoader = ({ 
  text = "Loading...", 
  size = "md", 
  className,
  ...props 
}: Omit<LoaderProps, 'text'> & { text?: string }) => (
  <LoaderContainer justify="center" className={cn("py-8", className)}>
    <Loader size={size} text={text} {...props} />
  </LoaderContainer>
)

export const ButtonLoader = ({ 
  size = "sm", 
  ...props 
}: LoaderProps) => (
  <Loader size={size} {...props} />
)