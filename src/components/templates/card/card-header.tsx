import * as React from 'react';
import { CardHeader } from '../../ui/card';
import { cn } from '@/lib/utils'

interface ICardHeader {
    children: React.ReactNode
    className?: string
}

function CardHeader({ children, className }: ICardHeader): React.ReactElement {
    return (
        <CardHeader className={cn("p-4 pb-0", className)}>
            {children}
        </CardHeader>
    )
}

export default CardHeader
