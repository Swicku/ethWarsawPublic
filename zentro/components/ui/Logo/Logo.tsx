"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useTheme } from "next-themes"
import { cn } from "@/lib/common/shared/utils"
import { routes } from "@/routes"

export interface LogoProps {
  className?: string
  width?: number
  height?: number
}

export const Logo = ({ className, width = 200, height = 60 }: LogoProps) => {
  const { theme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div 
        className={cn("flex justify-center", className)}
        style={{ width, height }}
      />
    )
  }

  const isDark = resolvedTheme === 'dark'
  const logoSrc = isDark ? '/zentro-white.png' : '/zentro-black.png'

  return (
    <div className={cn("flex justify-center", className)}>
      <Link href={routes.home}>
        <Image
          src={logoSrc}
          alt="Zentro Logo"
          width={width}
          height={height}
          className="object-contain cursor-pointer"
          priority
        />
      </Link>
    </div>
  )
}