import { Button } from '@/components/ui/button'
import { LoaderCircle } from 'lucide-react'
import { cn } from "@/lib/utils";
import { useMemo } from "react";


interface IButton {
    id?: string;
    children?: React.ReactNode;
    onClick?: (e: React.MouseEvent) => void;
    disabled?: boolean;
    size?: "sm" | "lg" | "icon" | "default" | "icon-sm" | "icon-lg" | null;
    className?: string;
    type?: "submit" | "reset" | "button"
    label?: string;
    full?: boolean;
    leftIcon?: React.ElementType;
    rightIcon?: React.ElementType;
    variant?: "default" | "link" | "outline" | "ghost" | "destructive" | "secondary" | null;
    loading?: boolean
    loadingText?: string;
}

function Button({
    variant,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    label,
    className,
    type,
    children,
    onClick,
    disabled,
    size,
    loading
}: IButton) {
    const IconLeft = loading ? LoaderCircle : LeftIcon
    const IconRight = loading ? LoaderCircle : RightIcon

    const iconClass = useMemo(() => {
        if (size?.startsWith('icon')) {
            if (size?.endsWith('sm')) return 'size-3.5'
            return 'size-4'
        }
    }, [size])

    const buttonIconClass = useMemo(() => {
        let str = ''
        if (size?.startsWith('icon')) {
            str = 'rounded-full'

            if (size?.endsWith('sm')) return str + ' size-4'
            if (size?.endsWith('lg')) return str + ' size-8'
            return str + ' size-6'
        }
    }, [size])

    return <Button
        className={cn(buttonIconClass, className)}
        size={size}
        onClick={onClick}
        disabled={disabled || loading}
        variant={variant}
        type={type}
    >
        {(IconLeft && (LeftIcon || !RightIcon)) && <IconLeft className={cn(loading ? 'animate-spin' : '', iconClass)} />}
        {children || label}
        {(IconRight && RightIcon) && <IconRight className={loading ? 'animate-spin' : ''} />}
    </Button>
}

export default Button