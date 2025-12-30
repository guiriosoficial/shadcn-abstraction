import { Textarea } from "@/components/ui/textarea";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import type * as React from "react";
import { maxLength, minLength } from "zod";

interface ITextarea {
    id?: string
    value: string
    onChange: (value: string) => void
    onBlur?: () => void
    errors?: string
    label?: string
    description?: string
    placeholder?: string
    maxLength?: number
    minLength?: number
    disabled?: boolean
}

function Textarea({
    value,
    onChange,
    onBlur,
    id,
    disabled,
    errors,
    label,
    placeholder,
    maxLength,
    minLength,
    description
}: ITextarea) {
    return (
        <Field data-invalid={Boolean(errors)}>
            {(label || description) && (
                <FieldContent>
                    {label && <FieldLabel htmlFor={id} className="text-foreground">{label}</FieldLabel>}
                    {description && <FieldDescription>{description}</FieldDescription>}
                </FieldContent>
            )}
            <Textarea
                disabled={disabled}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={() => onBlur()}
                maxLength={maxLength}
                minLength={minLength}
            />
            {errors && <FieldError>{errors}</FieldError>}
        </Field>
    )
}

export default Textarea