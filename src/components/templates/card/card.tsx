import * as React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils'

interface ICard {
    children: React.ReactNode
    onClick?: () => void
    className?: string
}

function Card({ children, onClick, className }: ICard): React.ReactElement {
    return (
        <Card
            className={cn('flex flex-col', onClick ? 'cursor-pointer' : '', className)}
            onClick={onClick}
        >
            {children}
        </Card>
    )
}

export default Card
