"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import type { SelectDTO } from "@/types/DTO/SelectDTO"
import { useEffect, useState } from "react"

interface ISelect<T = string | number | null | undefined> {
    id: string
    label?: string
    description?: string
    items?: SelectDTO<string | number>[]
    value: T
    disabled?: boolean;
    onChange: (value: T) => void
    onBlur?: () => void
    placeholder?: string
    loading?: boolean
    errors?: string
}

function Select<T = string | number | null | undefined>({
    id,
    label,
    loading,
    description,
    disabled,
    placeholder,
    value,
    items = [],
    onChange,
    onBlur,
    errors,
}: ISelect<T>) {
    const [stringValue, setStringValue] = useState(value != null ? String(value) : undefined);

    useEffect(() => {
        if (value != stringValue)
            setStringValue(String(value))
    }, [stringValue, value]);

    const handleValueChange = (newValue: string) => {
        const match = items.find(item => String(item.value) === newValue)
        if (!match) return
        onChange(match.value as T)

        if (onBlur)
            onBlur();
    }

    return (
        <Field className="gap-1" data-invalid={Boolean(errors)}>
            {(label || description) && (
                <FieldContent>
                    {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
                    {description && <FieldDescription>{description}</FieldDescription>}
                </FieldContent>
            )}
            <Select
                value={stringValue}
                disabled={disabled || loading}
                onValueChange={handleValueChange}
                onOpenChange={(open) => {
                    if (!open && onBlur)
                        onBlur()
                }}
            >
                <div className="group [&_[data-state=open]_svg]:rotate-180 [&_svg]:transition-transform [&_svg]:origin-center">
                    <SelectTrigger className="w-full cursor-pointer" id={id} aria-invalid={Boolean(errors)}>
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                </div>
                <SelectContent>
                    {loading
                        ? <SelectItem key="loading" value="loading" disabled>Carregando...</SelectItem>
                        : !items?.length
                            ? <SelectItem key="empty" value="empty" disabled>Nenhum resultado...</SelectItem>
                            : items.map((item) => (
                                <SelectItem className="cursor-pointer" key={String(item.value)} value={String(item.value)}>
                                    {item.label}
                                </SelectItem>
                            ))
                    }
                </SelectContent>
            </Select>
            {errors && <FieldError>{errors}</FieldError>}
        </Field >
    )
}

export default Select
