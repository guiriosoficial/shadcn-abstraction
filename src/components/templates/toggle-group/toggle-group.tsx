"use client"

import type React from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

interface IToggleItems {
    value: string | number
    label: string | number
    rightIcon?: React.ElementType
    leftIcon?: React.ElementType
}

interface IToggleGroup<T> {
    id?: string
    items?: IToggleItems[]
    label?: string
    description?: string
    errors?: string
    multiple?: boolean
    loading?: boolean
    disabled?: boolean
    value: T | T[] | null | undefined
    onChange: (value: T | T[] | null | undefined) => void
}

function ToggleGroup<T extends string | number = string | number>({
    id,
    items = [],
    value,
    onChange,
    label,
    description,
    disabled,
    errors,
    loading,
    multiple = false,
}: IToggleGroup<T>) {
    const stringValue = multiple
        ? Array.isArray(value)
            ? value.map((v) => String(v))
            : []
        : value != null
            ? String(value)
            : undefined

    const handleValueChange = (newValue: string | string[]) => {
        const isNumberType = items.length > 0 && typeof items[0].value === "number"


        const toNumberIfNeeded = (v: string) =>
            isNumberType ? Number(v) : v

        if (multiple) {
            const values = Array.isArray(newValue)
                ? newValue.map(toNumberIfNeeded)
                : []

            onChange?.(values as T[])
        } else {
            const val = typeof newValue === "string"
                ? toNumberIfNeeded(newValue)
                : undefined

            onChange?.(val as T)
        }
    }

    return (
        <Field data-invalid={Boolean(errors)}>
            <FieldContent>
                {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
                {description && <FieldDescription>{description}</FieldDescription>}
            </FieldContent>

            <ToggleGroup
                {...(multiple
                    ? {
                        type: "multiple",
                        value: (Array.isArray(stringValue) ? stringValue : []) as string[],
                        onValueChange: handleValueChange as (v: string[]) => void,
                    }
                    : {
                        type: "single",
                        value: (typeof stringValue === "string" ? stringValue : undefined) as string | undefined,
                        onValueChange: handleValueChange as (v: string) => void,
                    })}
                spacing={2}
                variant="outline"
                className="flex flex-wrap gap-2"
            >
                {items?.map(({ value: val, label, rightIcon: RightIcon, leftIcon: LeftIcon }) => (
                    <ToggleGroupItem
                        key={String(val)}
                        value={String(val)}
                        disabled={disabled}
                        aria-label={String(label)}
                        className="transition-all duration-200 data-[state=on]:bg-blue-500 data-[state=on]:border-blue-500 data-[state=on]:font-semibold"
                    >
                        {LeftIcon && <LeftIcon />}
                        {label}
                        {RightIcon && <RightIcon />}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>

            {errors && <FieldError>{errors}</FieldError>}
        </Field>
    )

}

export default ToggleGroup