import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FieldId } from "../backend.d";
import { useGetAllFields } from "../hooks/useQueries";

interface FieldSelectorProps {
  value: FieldId | null;
  onChange: (id: FieldId) => void;
  placeholder?: string;
  ocid?: string;
}

export default function FieldSelector({
  value,
  onChange,
  placeholder = "اختر الحقل",
  ocid,
}: FieldSelectorProps) {
  const { data: fields, isLoading } = useGetAllFields();

  return (
    <Select
      value={value?.toString() ?? ""}
      onValueChange={(v) => onChange(BigInt(v))}
      disabled={isLoading}
    >
      <SelectTrigger
        className="bg-secondary border-input w-56"
        data-ocid={ocid}
      >
        <SelectValue
          placeholder={isLoading ? "جاري التحميل..." : placeholder}
        />
      </SelectTrigger>
      <SelectContent className="bg-popover border-border">
        {fields?.map((f) => (
          <SelectItem key={f.id.toString()} value={f.id.toString()}>
            {f.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
