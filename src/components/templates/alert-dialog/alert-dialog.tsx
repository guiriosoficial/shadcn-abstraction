import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface IAlertDialog {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    title?: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

export function AlertDialog({ title, description, onCancel, cancelText, confirmText, onConfirm, open, onOpenChange }: IAlertDialog) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    {title && <AlertDialogTitle>{title}</AlertDialogTitle>}
                    {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
                </AlertDialogHeader>
                <AlertDialogFooter>
                    {onConfirm && <AlertDialogCancel onClick={onCancel}>{cancelText ?? "Cancelar"}</AlertDialogCancel>}
                    {onConfirm && <AlertDialogAction onClick={onConfirm}>{confirmText ?? "Confirmar"}</AlertDialogAction>}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default AlertDialog