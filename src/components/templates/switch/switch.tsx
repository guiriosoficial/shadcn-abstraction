import { Switch } from "@/components/ui/switch";
import { FieldDescription, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";

interface ISwitch {
  id: string;
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  activeText?: string;
  inactiveText?: string;
  description?: string;
  className?: string
}

function Switch({
   className,
   id,
   value,
   onChange,
   label,
   disabled,
   description,
   activeText = "Ativo",
   inactiveText = "Inativo" 
}: ISwitch) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2">
          {label && <FieldLabel>{label}</FieldLabel>}
          <Switch disabled={disabled} id={id} checked={value} onCheckedChange={onChange} />
          <Label htmlFor={id}>{value ? activeText : inactiveText}</Label>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
    </div>
  );
}

export default Switch;
