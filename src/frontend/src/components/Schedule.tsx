import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Calendar, Clock, Droplets, Power, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { FieldId } from "../backend.d";
import {
  dateToNs,
  nsToDate,
  useGetAllFields,
  useGetIrrigationSchedule,
  useSetIrrigationSchedule,
} from "../hooks/useQueries";
import FieldSelector from "./FieldSelector";

interface ScheduleProps {
  selectedFieldId: FieldId | null;
  onSelectField: (id: FieldId) => void;
}

const DAYS_AR = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];
const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Schedule({
  selectedFieldId,
  onSelectField,
}: ScheduleProps) {
  const { data: fields } = useGetAllFields();
  const { data: schedule, isLoading } =
    useGetIrrigationSchedule(selectedFieldId);
  const setSchedule = useSetIrrigationSchedule();

  const [startTime, setStartTime] = useState("06:00");
  const [duration, setDuration] = useState("30");
  const [activeDays, setActiveDays] = useState<number[]>([1, 3, 5]);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (schedule) {
      // Parse startTime from nanoseconds
      const d = nsToDate(schedule.startTime);
      const hours = d.getUTCHours().toString().padStart(2, "0");
      const minutes = d.getUTCMinutes().toString().padStart(2, "0");
      setStartTime(`${hours}:${minutes}`);
      setDuration(schedule.durationMinutes.toString());
      setActiveDays(schedule.activeDays.map(Number));
      setIsActive(schedule.isActive);
    }
  }, [schedule]);

  const toggleDay = (day: number) => {
    setActiveDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort(),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFieldId) {
      toast.error("الرجاء اختيار حقل أولاً");
      return;
    }
    try {
      const [h, m] = startTime.split(":").map(Number);
      const startDate = new Date(0);
      startDate.setUTCHours(h, m, 0, 0);
      await setSchedule.mutateAsync({
        fieldId: selectedFieldId,
        startTime: dateToNs(startDate),
        durationMinutes: BigInt(Number.parseInt(duration)),
        activeDays: activeDays.map(BigInt),
        isActive,
      });
      toast.success("تم حفظ جدول الري بنجاح");
    } catch {
      toast.error("فشل في حفظ الجدول");
    }
  };

  const selectedField = fields?.find((f) => f.id === selectedFieldId);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">جدول الري</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            ضبط مواعيد ومدة الري لكل حقل
          </p>
        </div>
        <FieldSelector
          value={selectedFieldId}
          onChange={onSelectField}
          ocid="schedule.field.select"
        />
      </div>

      {!selectedFieldId ? (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="py-16 text-center">
            <Calendar className="w-12 h-12 text-primary mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              اختر حقلاً
            </h3>
            <p className="text-sm text-muted-foreground">
              اختر حقلاً لعرض وتعديل جدول الري
            </p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Schedule Form */}
          <Card className="bg-card border-border shadow-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">إعدادات الري</CardTitle>
                {selectedField && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-primary/10 border-primary/30 text-primary"
                  >
                    {selectedField.name}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Active toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-border/40">
                  <div className="flex items-center gap-2">
                    <Power className="w-4 h-4 text-primary" />
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        تفعيل الجدول
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {isActive ? "الجدول نشط" : "الجدول معطل"}
                      </div>
                    </div>
                  </div>
                  <Switch
                    checked={isActive}
                    onCheckedChange={setIsActive}
                    data-ocid="schedule.active.switch"
                  />
                </div>

                {/* Time and Duration */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      وقت البدء
                    </Label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="bg-secondary border-input"
                      data-ocid="schedule.time.input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-water" />
                      المدة (دقيقة)
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      max="480"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="bg-secondary border-input"
                      data-ocid="schedule.duration.input"
                    />
                  </div>
                </div>

                {/* Days selector */}
                <div className="space-y-2">
                  <Label className="text-sm text-foreground/80">
                    أيام الري
                  </Label>
                  <div className="flex gap-2 flex-wrap">
                    {DAYS_AR.map((day, i) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(i)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                          activeDays.includes(i)
                            ? "bg-primary/20 border-primary/50 text-primary"
                            : "bg-secondary/50 border-border/40 text-muted-foreground hover:border-primary/30"
                        }`}
                        data-ocid={`schedule.day.toggle.${i + 1}`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={setSchedule.isPending}
                  data-ocid="schedule.save_button"
                >
                  <Save className="w-4 h-4" />
                  {setSchedule.isPending ? "جاري الحفظ..." : "حفظ الجدول"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Weekly Calendar View */}
          <Card className="bg-card border-border shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">العرض الأسبوعي</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {DAYS_AR.map((day, i) => {
                  const isScheduled = activeDays.includes(i);
                  const isToday = new Date().getDay() === i;
                  return (
                    <div
                      key={day}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        isScheduled
                          ? "bg-primary/10 border-primary/30"
                          : "bg-secondary/30 border-border/30 opacity-50"
                      } ${isToday ? "ring-1 ring-primary/50" : ""}`}
                      data-ocid={`schedule.week.item.${i + 1}`}
                    >
                      <div className="w-8 text-center">
                        <span
                          className={`text-xs font-bold ${isToday ? "text-primary" : "text-muted-foreground"}`}
                        >
                          {DAYS_EN[i]}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div
                          className={`text-sm font-medium ${isScheduled ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {day}
                        </div>
                        {isScheduled && (
                          <div className="text-xs text-primary">
                            {startTime} — مدة {duration} دقيقة
                          </div>
                        )}
                      </div>
                      <div>
                        {isScheduled ? (
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-primary pulse-ok" />
                            <span className="text-[10px] text-primary">
                              مجدول
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">
                            —
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
