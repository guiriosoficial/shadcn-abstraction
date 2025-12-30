import {Collapsible, CollapsibleTrigger, CollapsibleContent} from "@/components/ui/collapsible"
import { ChevronDown } from "lucide-react";
import React, {useState} from "react";
import {cn} from "@/lib/utils";

interface ICollapsible {
    children: React.ReactNode
    open?: boolean
    title?: string
    description?: string
    icon?: React.ElementType
    onChange?: (open: boolean) => void
    className?: string
}

function Collapsible ({ children, open, title, description, icon: Icon, onChange, className }: ICollapsible) {
    const [localOpen, setLocalOpen] = useState(open)
    const handleChangeOpen = (isOpen: boolean) => {
        setLocalOpen(isOpen)
        if (onChange) onChange(isOpen)
    }
    
    return (
        <Collapsible open={localOpen} onOpenChange={setLocalOpen}>
            <CollapsibleTrigger onClick={() => handleChangeOpen(!localOpen)}>
                <div className="flex items-center justify-between w-full p-4 cursor-pointer transition-colors rounded hover:bg-muted/20 dark:hover:bg-muted/30">
                    <div className="flex items-center gap-4">
                        {Icon && <Icon className="size-6"/>}
                        {(title || description) && <div className="text-left">
                            {title && <h3 className="font-semibold">{title}</h3>}
                            {description && <p className="text-sm text-muted-foreground">{description}</p>}
                        </div>}
                    </div>
                    <ChevronDown className={cn(localOpen ? '-rotate-180' : '', 'size-4 text-muted-foreground transition-all')} />
                </div>
            </CollapsibleTrigger>
            <CollapsibleContent className={cn('p-4 flex flex-col gap-4', className)}>
                {children}
            </CollapsibleContent>
        </Collapsible>
    )
}

export default  Collapsible