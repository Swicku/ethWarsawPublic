"use client"

import * as React from "react"
import { cn } from "@/lib/common/shared/utils"
import {
  cardVariants,
  cardHeaderVariants,
  cardTitleVariants,
  cardDescriptionVariants,
  cardContentVariants,
  cardFooterVariants,
  cardActionVariants,
  type CardVariantProps,
  type CardHeaderVariantProps,
  type CardTitleVariantProps,
  type CardDescriptionVariantProps,
  type CardContentVariantProps,
  type CardFooterVariantProps,
  type CardActionVariantProps,
} from "./Card.styles"

export const Card = ({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"div"> & CardVariantProps) => {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export const CardHeader = ({
  className,
  spacing,
  ...props
}: React.ComponentProps<"div"> & CardHeaderVariantProps) => {
  return (
    <div
      data-slot="card-header"
      className={cn(cardHeaderVariants({ spacing, className }))}
      {...props}
    />
  )
}

export const CardTitle = ({
  className,
  size,
  ...props
}: React.ComponentProps<"div"> & CardTitleVariantProps) => {
  return (
    <div
      data-slot="card-title"
      className={cn(cardTitleVariants({ size, className }))}
      {...props}
    />
  )
}

export const CardDescription = ({
  className,
  size,
  ...props
}: React.ComponentProps<"div"> & CardDescriptionVariantProps) => {
  return (
    <div
      data-slot="card-description"
      className={cn(cardDescriptionVariants({ size, className }))}
      {...props}
    />
  )
}

export const CardAction = ({
  className,
  ...props
}: React.ComponentProps<"div"> & CardActionVariantProps) => {
  return (
    <div
      data-slot="card-action"
      className={cn(cardActionVariants({ className }))}
      {...props}
    />
  )
}

export const CardContent = ({
  className,
  spacing,
  ...props
}: React.ComponentProps<"div"> & CardContentVariantProps) => {
  return (
    <div
      data-slot="card-content"
      className={cn(cardContentVariants({ spacing, className }))}
      {...props}
    />
  )
}

export const CardFooter = ({
  className,
  spacing,
  justify,
  ...props
}: React.ComponentProps<"div"> & CardFooterVariantProps) => {
  return (
    <div
      data-slot="card-footer"
      className={cn(cardFooterVariants({ spacing, justify, className }))}
      {...props}
    />
  )
}