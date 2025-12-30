"use client"

import { Field, FieldContent, FieldError, FieldLabel, FieldDescription } from "@/components/ui/field"
import { Calendar } from "@/components/ui/calendar"
import { useEffect, useState, useRef, useMemo, useCallback } from "react"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import { Input } from "@/components/commons/input"
import { formatDate, parseDate } from "@/lib/utils";
import { ptBR } from "date-fns/locale"
import type * as React from "react";

type DateFormat = "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY"

interface IDatePicker<T = Date | string | null | undefined> {
    id: string
    value?: T
    placeholder?: string
    label?: string
    description?: string
    // agora aceita Date | string | null
    max?: Date | string | null,
    min?: Date | string | null,
    errors?: string
    outputFormat?: DateFormat
    onChange: (value: T) => void
    onBlur?: () => void
    className?: string
    returnAsDate?: boolean
    disabled?: boolean | ((date: Date) => boolean)
}

function normalizeDate(date: Date): Date {
    const normalized = new Date(date)
    normalized.setHours(12, 0, 0, 0)
    return normalized
}

function applyMask(value: string): string {
    const numbers = value.replace(/\D/g, "")

    if (numbers.length <= 2) {
        return numbers
    } else if (numbers.length <= 4) {
        return `${numbers.slice(0, 2)}/${numbers.slice(2)}`
    } else {
        return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`
    }
}

function parseMaskedInput(maskedValue: string): Date | null {
    const numbers = maskedValue.replace(/\D/g, "")

    if (numbers.length !== 8) return null

    const day = Number.parseInt(numbers.slice(0, 2), 10)
    const month = Number.parseInt(numbers.slice(2, 4), 10)
    const year = Number.parseInt(numbers.slice(4, 8), 10)

    if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1000) {
        return null
    }

    const date = new Date(year, month - 1, day, 12, 0, 0, 0)

    if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
        return null
    }

    return date
}

function DatePicker<T extends Date | string | null | undefined = string>({
    id,
    value,
    placeholder = "DD/MM/YYYY",
    label,
    description,
    errors,
    max,
    min,
    outputFormat = "YYYY-MM-DD",
    returnAsDate,
    onChange,
    onBlur,
    className,
    disabled,
}: IDatePicker<T>) {
    const [open, setOpen] = useState<boolean>(false)
    const [selectedDate, setSelectedDate] = useState<Date | null>(parseDate(value))
    const [inputValue, setInputValue] = useState<string>("")
    const previousInputRef = useRef<string>("")

    const minDate = useMemo(() => {
        if (min === null || min === undefined) return undefined
        if (min instanceof Date) return normalizeDate(min)
        const parsed = parseDate(min as any)
        return parsed ? normalizeDate(parsed) : undefined
    }, [min])

    const maxDate = useMemo(() => {
        if (max === null || max === undefined) return undefined
        if (max instanceof Date) return normalizeDate(max)
        const parsed = parseDate(max as any)
        return parsed ? normalizeDate(parsed) : undefined
    }, [max])

    const isDisabledDate = useCallback(
        (date?: Date | null) => {
            if (!date) return false
            const normalized = normalizeDate(date)

            if (disabled === true) {
                return true
            }
            if (typeof disabled === "function" && disabled(normalized)) {
                return true
            }

            if (minDate && normalized.getTime() < minDate.getTime()) return true
            if (maxDate && normalized.getTime() > maxDate.getTime()) return true

            return false
        },
        [disabled, minDate, maxDate]
    )

    const calendarDisabled = useMemo(() => {
        // se existir qualquer restrição, retorna uma função para o Calendar
        if (disabled || minDate || maxDate) {
            return (date: Date) => isDisabledDate(date)
        }
        return undefined
    }, [disabled, isDisabledDate, minDate, maxDate])

    useEffect(() => {
        const parsedDate = parseDate(value)
        setSelectedDate(parsedDate)
        if (parsedDate) {
            const formatted = formatDate(parsedDate, "DD/MM/YYYY")
            setInputValue(formatted)
            previousInputRef.current = formatted
        } else {
            setInputValue("")
            previousInputRef.current = ""
        }
    }, [value])

    const emitChange = (date: Date | null) => {
        if (!date) {
            onChange(null as T)
            previousInputRef.current = ""
            return
        }

        // evita emitir se a data estiver fora do intervalo
        if (isDisabledDate(date)) {
            return
        }

        if (returnAsDate) {
            onChange(date as T)
        } else {
            onChange(formatDate(date, outputFormat) as T)
        }

        previousInputRef.current = formatDate(date, "DD/MM/YYYY")
    }

    const handleCalendarSelect = (date: Date | undefined) => {
        if (!date) return

        const normalizedDate = normalizeDate(date)

        if (isDisabledDate(normalizedDate)) return

        setSelectedDate(normalizedDate)
        const formatted = formatDate(normalizedDate, "DD/MM/YYYY")
        setInputValue(formatted)
        emitChange(normalizedDate)
        setOpen(false)
    }

    const handleInputChange = (value?: string | number | null) => {
        if (!value) {
            setInputValue("")
            setSelectedDate(null)
            emitChange(null)
            return
        }

        const stringValue = String(value)

        const numbers = stringValue.replace(/\D/g, "")

        if (numbers.length === 0) {
            setInputValue("")
            setSelectedDate(null)
            emitChange(null)
            return
        }

        const limitedNumbers = numbers.slice(0, 8)

        let maskedValue = limitedNumbers
        if (limitedNumbers.length > 2) {
            maskedValue = `${limitedNumbers.slice(0, 2)}/${limitedNumbers.slice(2)}`
        }
        if (limitedNumbers.length > 4) {
            maskedValue = `${limitedNumbers.slice(0, 2)}/${limitedNumbers.slice(2, 4)}/${limitedNumbers.slice(4)}`
        }

        setInputValue(maskedValue)

        if (limitedNumbers.length === 8) {
            const parsedDate = parseMaskedInput(maskedValue)
            const current = parseDate(typeof value === 'string' || value === null || value === undefined ? value : String(value))
            if (parsedDate && !isDisabledDate(parsedDate)) {
                setSelectedDate(parsedDate)
                if (!current || (current?.getTime() ?? 0) !== parsedDate.getTime()) {
                    emitChange(parsedDate)
                } else {
                    previousInputRef.current = maskedValue
                }
            }
        }
    }

    const handleInputBlur = () => {
        const current = parseDate(value)

        const revertToCurrent = () => {
            if (current) {
                const formatted = formatDate(current, "DD/MM/YYYY")
                setInputValue(formatted)
                previousInputRef.current = formatted
                setSelectedDate(current)
            } else {
                setInputValue("")
                previousInputRef.current = ""
                setSelectedDate(null)
            }
        }

        if (inputValue.length === 0) {
            setSelectedDate(null)
            emitChange(null)
            previousInputRef.current = ""
            if (onBlur) onBlur()
            return
        }

        const numbers = inputValue.replace(/\D/g, "")

        if (numbers.length === 0) {
            setInputValue("")
            setSelectedDate(null)
            emitChange(null)
            previousInputRef.current = ""
            if (onBlur) onBlur()
            return
        }

        if (numbers.length === 8) {
            const maskedValue = applyMask(numbers)
            const parsedDate = parseMaskedInput(maskedValue)
            if (parsedDate && !isDisabledDate(parsedDate)) {
                setSelectedDate(parsedDate)
                setInputValue(maskedValue)
                if (!current || (current?.getTime() ?? 0) !== parsedDate.getTime()) {
                    emitChange(parsedDate)
                } else {
                    previousInputRef.current = maskedValue
                }
            } else {
                revertToCurrent()
            }
        } else {
            revertToCurrent()
        }

        if (onBlur) onBlur();
    }

    return (
        <Popover open={open && disabled !== true} onOpenChange={setOpen}>
            <PopoverAnchor>
                <Input
                    id={id}
                    className={className}
                    value={inputValue}
                    label={label}
                    description={description}
                    onChange={(value) => handleInputChange(value as string | number | null)}
                    rightIcon={CalendarIcon}
                    onRightIconClick={() => setOpen((v) => !v)}
                    onBlur={handleInputBlur}
                    maxLength={10}
                    disabled={disabled === true}
                    placeholder={placeholder}
                    errors={errors}
                />
            </PopoverAnchor>

            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    locale={ptBR}
                    mode="single"
                    selected={selectedDate || undefined}
                    onSelect={handleCalendarSelect}
                    captionLayout="dropdown"
                    disabled={calendarDisabled}
                />
            </PopoverContent>
        </Popover>
    )
}

export default DatePicker
