import * as React from 'react';
import { CardFooter } from '../../ui/card';

interface ICardFooter {
    children: React.ReactNode
    className: string
}

function CardFooter({ children, className }: ICardFooter): React.ReactElement {
    return (
        <CardFooter className={className}>
            {children}
        </CardFooter>
    )
}

export default CardFooter
