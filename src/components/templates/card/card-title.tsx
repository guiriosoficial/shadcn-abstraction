import * as React from 'react';
import { CardTitle } from '../../ui/card';
import {cn} from "@/lib/utils";

interface ICardTitle {
    children: React.ReactNode
    className?: string
}

function CardTitle({ children, className }: ICardTitle): React.ReactElement {
    return (
        <CardTitle className={cn(`font text-xl font-bold text-foreground`, className)}>
           {children}
        </CardTitle>
    )
}

export default CardTitle
