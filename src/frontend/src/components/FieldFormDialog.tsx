import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Field } from "../backend.d";

interface FieldFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    area: number;
    cropType: string;
    minMoisture: number;
    maxMoisture: number;
    location: string;
  }) => Promise<void>;
  initialData?: Field | null;
  isPending?: boolean;
}

export default function FieldFormDialog({
  open,
  onClose,
  onSubmit,
  initialData,
  isPending,
}: FieldFormDialogProps) {
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [cropType, setCropType] = useState("");
  const [minMoisture, setMinMoisture] = useState("40");
  const [maxMoisture, setMaxMoisture] = useState("80");
  const [location, setLocation] = useState("");

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setArea(initialData.area.toString());
      setCropType(initialData.cropType);
      setMinMoisture(initialData.minMoisture.toString());
      setMaxMoisture(initialData.maxMoisture.toString());
      setLocation(initialData.location);
    } else {
      setName("");
      setArea("");
      setCropType("");
      setMinMoisture("40");
      setMaxMoisture("80");
      setLocation("");
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      name,
      area: Number.parseFloat(area) || 0,
      cropType,
      minMoisture: Number.parseFloat(minMoisture) || 40,
      maxMoisture: Number.parseFloat(maxMoisture) || 80,
      location,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-md w-full"
        data-ocid="field.dialog"
        dir="rtl"
      >
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {initialData ? "تعديل الحقل" : "إضافة حقل جديد"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="field-name" className="text-sm text-foreground/80">
              اسم الحقل
            </Label>
            <Input
              id="field-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: حقل القمح الشمالي"
              required
              data-ocid="field.name.input"
              className="bg-secondary border-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="field-area"
                className="text-sm text-foreground/80"
              >
                المساحة (هكتار)
              </Label>
              <Input
                id="field-area"
                type="number"
                step="0.1"
                min="0"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="5.0"
                required
                data-ocid="field.area.input"
                className="bg-secondary border-input"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="field-crop"
                className="text-sm text-foreground/80"
              >
                نوع المحصول
              </Label>
              <Input
                id="field-crop"
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                placeholder="قمح، طماطم..."
                required
                data-ocid="field.croptype.input"
                className="bg-secondary border-input"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="field-location"
              className="text-sm text-foreground/80"
            >
              الموقع
            </Label>
            <Input
              id="field-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="المنطقة الشمالية، القطاع A..."
              required
              data-ocid="field.location.input"
              className="bg-secondary border-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="field-min" className="text-sm text-foreground/80">
                الحد الأدنى للرطوبة (%)
              </Label>
              <Input
                id="field-min"
                type="number"
                min="0"
                max="100"
                value={minMoisture}
                onChange={(e) => setMinMoisture(e.target.value)}
                required
                data-ocid="field.minmoisture.input"
                className="bg-secondary border-input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="field-max" className="text-sm text-foreground/80">
                الحد الأقصى للرطوبة (%)
              </Label>
              <Input
                id="field-max"
                type="number"
                min="0"
                max="100"
                value={maxMoisture}
                onChange={(e) => setMaxMoisture(e.target.value)}
                required
                data-ocid="field.maxmoisture.input"
                className="bg-secondary border-input"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="field.cancel_button"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="field.submit_button"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  جاري الحفظ...
                </span>
              ) : initialData ? (
                "حفظ التعديلات"
              ) : (
                "إضافة الحقل"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
