import * as React from 'react';
import { CardDescription } from '../../ui/card';

interface ICardDescription {
    children: React.ReactNode
    className?: string
}

function CardDescription({ className, children }: ICardDescription): React.ReactElement {
    return (
        <CardDescription className={className}>
            {children}
        </CardDescription>
    )
}

export default CardDescription