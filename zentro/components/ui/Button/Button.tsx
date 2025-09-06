"use client"

import * as React from "react"
import {Slot} from "@radix-ui/react-slot"
import {ButtonVariantProps, buttonVariants} from "./Button.styles";
import {cn} from "@/lib/common/shared/utils";


export const Button = ({
                               className,
                               variant,
                               size,
                               asChild = false,
                               ...props
                           }: React.ComponentProps<"button"> &
    ButtonVariantProps & {
    asChild?: boolean
}) => {
    const Comp = asChild ? Slot : "button"

    return (
        <Comp
            data-slot="button"
            className={cn(buttonVariants({variant, size, className}))}
            {...props}
        />
    )
}
