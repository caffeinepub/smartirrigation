import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Droplets, Plus, Thermometer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { FieldId } from "../backend.d";
import {
  nsToDate,
  useGetAllFields,
  useGetSensorReadings,
  useRecordSensorReading,
} from "../hooks/useQueries";
import FieldSelector from "./FieldSelector";
import MoistureGauge, {
  getMoistureStatus,
  getMoistureColor,
} from "./MoistureGauge";

interface SensorsProps {
  selectedFieldId: FieldId | null;
  onSelectField: (id: FieldId) => void;
}

export default function Sensors({
  selectedFieldId,
  onSelectField,
}: SensorsProps) {
  const { data: fields } = useGetAllFields();
  const { data: readings, isLoading } = useGetSensorReadings(selectedFieldId);
  const recordReading = useRecordSensorReading();

  const [moisture, setMoisture] = useState("60");
  const [temperature, setTemperature] = useState("25");
  const [formOpen, setFormOpen] = useState(false);

  const selectedField = fields?.find((f) => f.id === selectedFieldId);
  const latestReading =
    readings && readings.length > 0
      ? readings.reduce((a, b) => (a.timestamp > b.timestamp ? a : b))
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFieldId) {
      toast.error("الرجاء اختيار حقل أولاً");
      return;
    }
    try {
      await recordReading.mutateAsync({
        fieldId: selectedFieldId,
        moisture: Number.parseFloat(moisture),
        temperature: Number.parseFloat(temperature),
      });
      toast.success("تم تسجيل القراءة بنجاح");
      setFormOpen(false);
      setMoisture("60");
      setTemperature("25");
    } catch {
      toast.error("فشل في تسجيل القراءة");
    }
  };

  const status =
    latestReading && selectedField
      ? getMoistureStatus(
          latestReading.moisture,
          selectedField.minMoisture,
          selectedField.maxMoisture,
        )
      : null;
  const statusColors = status ? getMoistureColor(status) : null;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            قراءات الحساسات
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            مراقبة الرطوبة ودرجة الحرارة
          </p>
        </div>
        <div className="flex items-center gap-3">
          <FieldSelector
            value={selectedFieldId}
            onChange={onSelectField}
            ocid="sensors.field.select"
          />
          <Button
            onClick={() => setFormOpen(!formOpen)}
            className="gap-2"
            data-ocid="sensors.add_button"
          >
            <Plus className="w-4 h-4" />
            إضافة قراءة
          </Button>
        </div>
      </div>

      {/* Add Reading Form */}
      {formOpen && (
        <Card className="bg-card border-primary/30 shadow-card animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">إضافة قراءة جديدة</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-water" />
                    نسبة الرطوبة (%)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={moisture}
                    onChange={(e) => setMoisture(e.target.value)}
                    required
                    data-ocid="sensors.moisture.input"
                    className="bg-secondary border-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                    <Thermometer className="w-3.5 h-3.5 text-amber" />
                    درجة الحرارة (°C)
                  </Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    required
                    data-ocid="sensors.temperature.input"
                    className="bg-secondary border-input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFormOpen(false)}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={recordReading.isPending || !selectedFieldId}
                  data-ocid="sensors.submit_button"
                >
                  {recordReading.isPending ? "جاري الحفظ..." : "حفظ القراءة"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Current Status */}
      {selectedField && latestReading && status && statusColors && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-card border-border shadow-card sm:col-span-1">
            <CardContent className="p-5 flex flex-col items-center gap-3">
              <MoistureGauge
                value={latestReading.moisture}
                min={selectedField.minMoisture}
                max={selectedField.maxMoisture}
                size={100}
              />
              <div className="text-center">
                <div className="text-sm font-medium text-foreground">
                  مستوى الرطوبة الحالي
                </div>
                <div className="text-xs text-muted-foreground">
                  النطاق المثالي: {selectedField.minMoisture}% —{" "}
                  {selectedField.maxMoisture}%
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-card sm:col-span-2">
            <CardContent className="p-5 space-y-4">
              <div className="text-sm font-semibold text-foreground">
                آخر قراءة مسجلة
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Droplets className="w-4 h-4 text-water" />
                    <span className="text-xs text-muted-foreground">
                      الرطوبة
                    </span>
                  </div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: statusColors.text }}
                  >
                    {latestReading.moisture.toFixed(1)}%
                  </div>
                  <Progress
                    value={latestReading.moisture}
                    className="h-1.5 mt-2"
                  />
                </div>
                <div className="bg-secondary/50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="w-4 h-4 text-amber" />
                    <span className="text-xs text-muted-foreground">
                      درجة الحرارة
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-amber">
                    {latestReading.temperature.toFixed(1)}°C
                  </div>
                  <Progress
                    value={(latestReading.temperature / 50) * 100}
                    className="h-1.5 mt-2"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {nsToDate(latestReading.timestamp).toLocaleString("ar-SA")}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* No field selected */}
      {!selectedFieldId && (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="py-16 text-center">
            <Droplets className="w-12 h-12 text-primary mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              اختر حقلاً
            </h3>
            <p className="text-sm text-muted-foreground">
              اختر حقلاً من القائمة أعلاه لعرض قراءاته
            </p>
          </CardContent>
        </Card>
      )}

      {/* Readings History */}
      {selectedFieldId && (
        <Card className="bg-card border-border shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">سجل القراءات</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 rounded-lg" />
                ))}
              </div>
            ) : !readings || readings.length === 0 ? (
              <div
                className="py-10 text-center"
                data-ocid="sensors.empty_state"
              >
                <p className="text-sm text-muted-foreground">
                  لا توجد قراءات مسجلة لهذا الحقل
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {[...readings]
                  .sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1))
                  .map((reading, idx) => {
                    const s = selectedField
                      ? getMoistureStatus(
                          reading.moisture,
                          selectedField.minMoisture,
                          selectedField.maxMoisture,
                        )
                      : "ok";
                    const c = getMoistureColor(s);
                    return (
                      <div
                        key={reading.timestamp.toString()}
                        className="flex items-center gap-4 p-3 rounded-lg bg-secondary/30 border border-border/40"
                        data-ocid={`sensors.item.${idx + 1}`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: c.stroke }}
                          />
                          <div className="flex items-center gap-3 text-sm">
                            <span
                              className="font-medium"
                              style={{ color: c.text }}
                            >
                              {reading.moisture.toFixed(1)}%
                            </span>
                            <Badge
                              variant="outline"
                              className="text-[10px] h-4 px-1.5"
                            >
                              <Droplets className="w-2.5 h-2.5 ml-0.5" />
                              رطوبة
                            </Badge>
                            <span className="text-amber font-medium">
                              {reading.temperature.toFixed(1)}°C
                            </span>
                            <Badge
                              variant="outline"
                              className="text-[10px] h-4 px-1.5"
                            >
                              <Thermometer className="w-2.5 h-2.5 ml-0.5" />
                              حرارة
                            </Badge>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground flex-shrink-0 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {nsToDate(reading.timestamp).toLocaleString("ar-SA")}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
