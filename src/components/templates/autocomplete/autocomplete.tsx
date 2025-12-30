"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Command, CommandList, CommandItem } from '@/components/ui/command'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { Input } from '@/components/commons/input'
import { debounce, uniqBy, isEqual, cn } from '@/lib/utils'
import type { SelectDTO } from "@/types/DTO/SelectDTO";
import Tag from "@/components/tag/tag";
import { Card, CardContent } from "@/components/commons/card";

interface IAutocomplete<T = string | number> {
    id?: string;
    label?: string
    placeholder?: string
    items?: SelectDTO<T>[]
    loading?: boolean
    value?: T | T[] | null | undefined
    onChange: (value: T | T[] | null) => void
    onBlur?: () => void
    onSearch?: (searchTerm: string) => void
    minChars?: number
    delay?: number
    className?: string
    multiple?: boolean
    errors?: string
    disabled?: boolean
    loadingText?: string
    emptyText?: string
}

function Autocomplete<T extends string | number>({
    id,
    label,
    placeholder = 'Pesquisar...',
    items = [],
    loading = false,
    value,
    onChange,
    onBlur,
    onSearch,
    disabled,
    minChars = 1,
    delay = 800,
    className,
    multiple = false,
    errors,
    loadingText = 'Carregando...',
    emptyText = 'Nenhum resultado encontrado.',
}: IAutocomplete<T>) {
    const inputRef = useRef<HTMLInputElement | null>(null)
    const wrapperRef = useRef<HTMLDivElement | null>(null)

    const [open, setOpen] = useState(false)
    const [inputValue, setInputValue] = useState('')
    const [localSelected, setLocalSelected] = useState<SelectDTO<T>[]>([])

    const isServerSide = !!onSearch

    useEffect(() => {
        if (value === null || value === undefined || (Array.isArray(value) && value.length === 0)) {
            if (localSelected.length !== 0) {
                setLocalSelected([]);
                setInputValue('');
            }
            return;
        }

        const values = (Array.isArray(value) ? value : [value]).map(v => String(v));
        const itemsFound = (items ?? []).filter(i => values.includes(String(i.value)));
        const missingValues = values.filter(v => !itemsFound.some(f => String(f.value) === v));
        const missingFromLocal = localSelected.filter(s => missingValues.includes(String(s.value)));
        const newLocalValues = uniqBy([...itemsFound, ...missingFromLocal], 'value');

        if (!isEqual(newLocalValues, localSelected)) {
            setLocalSelected(newLocalValues);

            if (!multiple) {
                setInputValue(newLocalValues.length === 1 ? String(newLocalValues[0].label) : '');
            }
        }
    }, [value, items, multiple, localSelected]);

    const seachItems = useMemo(() => {
        return debounce((value: string) => onSearch?.(value), delay)
    }, [onSearch, delay]);

    useEffect(() => {
        return () => {
            (seachItems as any)?.cancel?.();
        };
    }, [seachItems]);

    const handleInputChange = (payload: string | number | null | undefined) => {
        const value = payload ? String(payload) : ''
        seachItems.cancel()
        setInputValue(value)

        if (isServerSide && value.length >= minChars) {
            seachItems(value)
            setOpen(true)
        }
    }

    const handleSelect = (opt: SelectDTO<T>) => {
        if (multiple) {
            const alreadySelected = localSelected.some(s => s.value === opt.value)
            const newSelected = alreadySelected
                ? localSelected.filter(s => s.value !== opt.value)
                : [...localSelected, opt]

            setLocalSelected(newSelected)
            onChange(newSelected.length ? newSelected.map(s => s.value) : [])
        } else {
            const alreadySelected = localSelected.some(s => s.value === opt.value)
            const newSelected = alreadySelected ? [] : [opt]

            setLocalSelected(newSelected)
            onChange(newSelected.length ? newSelected[0].value : null)
            setInputValue('')
            setOpen(false)
            inputRef.current?.blur()
        }
    }

    const handleClear = () => {
        setLocalSelected([])
        onChange(multiple ? [] : null)
    }

    // não fechar diretamente aqui — vamos controlar fechamento no wrapper onBlurCapture
    const handleInputBlur = () => {
        if (localSelected.length > 0 && multiple) {
            setInputValue("")
        }
    }

    const handleInputFocus = () => {
        if (!disabled) setOpen(true)
    }

    const handleRightIconClick = () => {
        if (inputValue) setInputValue('')
        else setOpen(v => !v)
    }

    const filteredItems = useMemo(() => {
        const term = inputValue.toLowerCase()
        if ((isServerSide && !term) || !term) return items
        return items.filter(i => String(i.label).toLowerCase().includes(term))
    }, [inputValue, isServerSide, items])

    const onWrapperBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
        const related = e.relatedTarget as Node | null
        if (!wrapperRef.current) return

        if (!related || !wrapperRef.current.contains(related)) {
            setOpen(false)
            if (onBlur) onBlur();
        }
    }

    const onWrapperKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Escape') {
            setOpen(false)
            inputRef.current?.blur()
        }
    }

    const selectedValues = localSelected.map(s => s.value)

    const valuePlaceholder = localSelected.length === 0
        ? placeholder
        : localSelected.length === 1
            ? String(localSelected[0].label)
            : `${localSelected.length} itens selecionados`
    const rightIcon = inputValue ? X : (props: React.ComponentProps<typeof ChevronDown>) =>
        <ChevronDown {...props} className={cn(props.className, "transform transition-transform duration-200 ease-in-out origin-center", "rotate-0", "group-focus-within:rotate-180")}
            style={{ transition: 'all 0.20s ease-in-out', transform: 'rotate(0deg)' }}
        />

    return (
        <div
            className={`flex flex-col gap-3 ${className}`}
            ref={wrapperRef}
            onBlurCapture={onWrapperBlurCapture}
            onKeyDown={onWrapperKeyDown}
        >
            <div className="relative">
                <Input
                    id={id}
                    ref={inputRef}
                    className={localSelected.length > 0 ? "placeholder:text-foreground focus:placeholder:text-muted-foreground" : ""}
                    label={label}
                    value={inputValue}
                    onChange={(value) => handleInputChange(value as string | number | null | undefined)}
                    onBlur={handleInputBlur}
                    placeholder={valuePlaceholder}
                    leftIcon={Search}
                    rightIcon={rightIcon}
                    disabled={disabled}
                    onRightIconClick={handleRightIconClick}
                    onFocus={handleInputFocus}
                    errors={errors}
                    autoComplete="off"
                />

                {open && !disabled && (
                    <div
                        className="absolute z-50 left-0 right-0 mt-1 w-full bg-popover text-popover-foreground rounded-md border shadow-md p-0"
                        role="listbox"
                        aria-expanded={open}
                    >
                        <Command>
                            <CommandList className="max-h-64 overflow-y-auto">
                                {inputValue.length < minChars ? (
                                    <CommandItem value="minchars" disabled>
                                        Digite pelo menos {minChars} caract{minChars === 1 ? 'er' : 'eres'}
                                    </CommandItem>
                                ) : (
                                    loading
                                        ? <CommandItem value="loading" disabled>{loadingText}</CommandItem>
                                        : filteredItems.length === 0
                                            ? <CommandItem value="empty" disabled>{emptyText}</CommandItem>
                                            : filteredItems.map(opt => (
                                                <CommandItem
                                                    className="cursor-pointer"
                                                    key={String(opt.value)}
                                                    value={String(opt.value)}
                                                    onSelect={() => handleSelect(opt)}
                                                    onMouseDown={e => e.preventDefault()} // evita blur antes do select
                                                >
                                                    {opt.label}
                                                    <Check className={cn('ml-auto h-4 w-4', selectedValues.includes(opt.value) ? 'opacity-100' : 'opacity-0')} />
                                                </CommandItem>
                                            ))
                                )}
                            </CommandList>
                        </Command>
                    </div>
                )}
            </div>

            {multiple &&
                <Card>
                    <CardContent className="p-2 flex gap-2 flex-wrap max-h-32 overflow-y-auto min-h-8">
                        {localSelected.map((item: SelectDTO<T>) => {
                            return (
                                <Tag key={item.value} onClose={() => handleSelect(item)}>
                                    {item.label}
                                </Tag>
                            )
                        })}
                        {localSelected.length > 0 &&
                            <Tag variant="destructive" onClick={() => handleClear()}>
                                Limpar seleção
                            </Tag>
                        }
                    </CardContent>
                </Card>
            }
        </div>
    )
}
export default Autocomplete
