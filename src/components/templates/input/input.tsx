"use client"

import { Input } from "@/components/ui/input"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import type * as React from "react"
import { forwardRef, useRef } from "react"
import { cn } from "@/lib/utils";

interface IInput<T = string | number | File[] | null | undefined> {
    id?: string
    value: T
    placeholder?: string
    label?: string
    description?: string
    errors?: string
    maxLength?: number
    minLength?: number
    max?: number | string,
    min?: number | string,
    prefix?: string
    suffix?: string
    disabled?: boolean
    type?: React.HTMLInputTypeAttribute
    multiple?: boolean;
    accept?: string | undefined;
    rightIcon?: React.ElementType
    leftIcon?: React.ElementType
    onBlur?: () => void
    onFocus?: (event: React.FocusEvent) => void
    onRightIconClick?: (event: React.MouseEvent) => void
    onLeftIconClick?: (event: React.MouseEvent) => void
    onChange: (value: T) => void
    currency?: boolean
    decimals?: number
    className?: string
    hidden?: boolean
    autoComplete?: string
}

function formatCurrency(value: number, decimals = 2): string {
    const valueStr = Math.abs(value).toFixed(decimals).replace(".", "")
    const paddedValue = valueStr.padStart(decimals + 1, "0")

    const integerPart = paddedValue.slice(0, -decimals)
    const decimalPart = paddedValue.slice(-decimals)

    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".")

    return `${value < 0 ? "-" : ""}${formattedInteger},${decimalPart}`
}

const Input = forwardRef<HTMLInputElement, IInput>(function Input<T = string | number | File[] | null | undefined>(
    {
        id,
        value,
        multiple = false,
        accept,
        placeholder,
        maxLength,
        minLength,
        max,
        min,
        disabled,
        label,
        description,
        errors,
        onFocus,
        onChange,
        prefix,
        className,
        suffix,
        rightIcon: RightIcon,
        leftIcon: LeftIcon,
        onRightIconClick,
        onLeftIconClick,
        onBlur,
        type = "text",
        currency = false,
        decimals = 2,
        hidden = false,
        autoComplete = "on",
    }: IInput<T>,
    ref: React.ForwardedRef<HTMLInputElement>,
) {
    const inputRef = useRef<HTMLInputElement | null>(null)
    const isFile = type === "file"

    const displayValue = (() => {
        if (isFile) return ""
        if (value === null || value === undefined) return ""

        if (currency) {
            const numValue = typeof value === "number" ? value : Number.parseFloat(String(value))
            return isNaN(numValue) ? "" : formatCurrency(numValue, decimals)
        }

        return String(value)
    })()

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isFile) {
            const list = e.target.files
            if (!list || list.length === 0) {
                onChange(null as unknown as T)
                if (inputRef.current) inputRef.current.value = ""
                return
            }
            const arr = Array.from(list)
            onChange(arr as unknown as T)
            if (inputRef.current) inputRef.current.value = ""
            return
        }

        const inputValue = currency
            ? e.target.value.replace(/\D/g, "")
            : e.target.value

        if (inputValue.trim() === "") {
            onChange(null as T)
            return
        }

        if (currency) {
            const numValue = Number.parseInt(inputValue, 10) / Math.pow(10, decimals)
            onChange(numValue as T)
            return
        }

        if (type === "number") {
            const numValue = Number(inputValue)
            onChange(numValue as T)
        } else {
            onChange(inputValue as T)
        }
    }

    return (
        <Field className={`gap-1 ${hidden ? 'hidden' : ''}`} data-invalid={Boolean(errors)}>
            {(label || description) && (
                <FieldContent>
                    {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
                    {description && <FieldDescription>{description}</FieldDescription>}
                </FieldContent>
            )}
            <div className="group relative">
                {LeftIcon && (
                    <LeftIcon
                        className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                        onClick={onLeftIconClick}
                    />
                )}
                {prefix && !LeftIcon &&
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {prefix}
                    </span>
                }
                <Input
                    ref={ref}
                    id={id}
                    type={type}
                    multiple={multiple}
                    accept={accept}
                    {...(!isFile ? { value: displayValue } : {})}
                    onChange={handleChange}
                    placeholder={placeholder}
                    aria-invalid={Boolean(errors)}
                    onBlur={onBlur}
                    onFocus={onFocus}
                    disabled={disabled}
                    maxLength={maxLength}
                    minLength={minLength}
                    max={max}
                    min={min}
                    className={cn(prefix || LeftIcon ? "pl-10" : "", suffix || RightIcon ? "pr-10" : "", className)}
                    hidden={hidden}
                    autoComplete={autoComplete}
                />
                {RightIcon && (
                    <RightIcon
                        className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground cursor-pointer"
                        onClick={onRightIconClick}
                    />
                )}
                {suffix && !RightIcon &&
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {suffix}
                    </span>
                }
            </div>
            {errors && <FieldError>{errors}</FieldError>}
        </Field>
    )
})

Input.displayName = "Input"

export default Input
