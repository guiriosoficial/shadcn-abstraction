import * as React from 'react';
import { CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils'

interface ICardContent {
    children: React.ReactNode
    className?: string
}

function CardContent({ children, className }: ICardContent): React.ReactElement {
    return (
        <CardContent className={cn('p-4', className)}>
            {children}
        </CardContent>
    )
}

export default CardContent
