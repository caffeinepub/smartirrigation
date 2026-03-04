import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  CheckCircle,
  Clock,
  Droplets,
  Loader2,
  Plus,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { FieldId } from "../backend.d";
import {
  Variant_scheduled_active_cancelled_completed,
  dateToNs,
  nsToDate,
  useGetAllFields,
  useGetIrrigationSessions,
  useLogIrrigationSession,
} from "../hooks/useQueries";
import FieldSelector from "./FieldSelector";

interface IrrigationLogProps {
  selectedFieldId: FieldId | null;
  onSelectField: (id: FieldId) => void;
}

const STATUS_LABELS: Record<string, string> = {
  scheduled: "مجدول",
  active: "نشط",
  completed: "مكتمل",
  cancelled: "ملغى",
};

const STATUS_STYLES: Record<string, string> = {
  scheduled: "bg-primary/15 border-primary/30 text-primary",
  active: "bg-leaf/15 border-leaf/30 text-leaf",
  completed: "bg-moisture-ok border-moisture-ok moisture-ok",
  cancelled: "bg-moisture-critical border-moisture-critical moisture-critical",
};

export default function IrrigationLog({
  selectedFieldId,
  onSelectField,
}: IrrigationLogProps) {
  const { data: fields } = useGetAllFields();
  const { data: sessions, isLoading } =
    useGetIrrigationSessions(selectedFieldId);
  const logSession = useLogIrrigationSession();

  const [formOpen, setFormOpen] = useState(false);
  const [waterAmount, setWaterAmount] = useState("500");
  const [startTimeStr, setStartTimeStr] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  });
  const [endTimeStr, setEndTimeStr] = useState("");
  const [status, setStatus] =
    useState<Variant_scheduled_active_cancelled_completed>(
      Variant_scheduled_active_cancelled_completed.completed,
    );

  const selectedField = fields?.find((f) => f.id === selectedFieldId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFieldId) {
      toast.error("الرجاء اختيار حقل أولاً");
      return;
    }
    try {
      await logSession.mutateAsync({
        fieldId: selectedFieldId,
        waterAmount: Number.parseFloat(waterAmount),
        startTime: dateToNs(new Date(startTimeStr)),
        endTime: endTimeStr ? dateToNs(new Date(endTimeStr)) : null,
        status,
      });
      toast.success("تم تسجيل جلسة الري بنجاح");
      setFormOpen(false);
    } catch {
      toast.error("فشل في تسجيل جلسة الري");
    }
  };

  const totalWater = sessions?.reduce((sum, s) => sum + s.waterAmount, 0) ?? 0;
  const completedCount =
    sessions?.filter(
      (s) =>
        s.status === Variant_scheduled_active_cancelled_completed.completed,
    ).length ?? 0;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">سجل الري</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            جلسات الري المسجلة
          </p>
        </div>
        <div className="flex items-center gap-3">
          <FieldSelector
            value={selectedFieldId}
            onChange={onSelectField}
            ocid="log.field.select"
          />
          <Button
            onClick={() => setFormOpen(!formOpen)}
            className="gap-2"
            disabled={!selectedFieldId}
            data-ocid="log.add_button"
          >
            <Plus className="w-4 h-4" />
            تسجيل جلسة ري
          </Button>
        </div>
      </div>

      {/* Stats */}
      {selectedFieldId && sessions && sessions.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">
                إجمالي الجلسات
              </div>
              <div className="text-2xl font-bold text-foreground">
                {sessions.length}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">
                مجموع المياه
              </div>
              <div className="text-2xl font-bold text-water">
                {totalWater.toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">لتر</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border shadow-card">
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">
                جلسات مكتملة
              </div>
              <div className="text-2xl font-bold text-leaf">
                {completedCount}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add Form */}
      {formOpen && selectedFieldId && (
        <Card className="bg-card border-primary/30 shadow-card animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">تسجيل جلسة ري جديدة</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-water" />
                    كمية الماء (لتر)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={waterAmount}
                    onChange={(e) => setWaterAmount(e.target.value)}
                    required
                    className="bg-secondary border-input"
                    data-ocid="log.water.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground/80">الحالة</Label>
                  <Select
                    value={status}
                    onValueChange={(v) =>
                      setStatus(
                        v as Variant_scheduled_active_cancelled_completed,
                      )
                    }
                  >
                    <SelectTrigger
                      className="bg-secondary border-input"
                      data-ocid="log.status.select"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    وقت البداية
                  </Label>
                  <Input
                    type="datetime-local"
                    value={startTimeStr}
                    onChange={(e) => setStartTimeStr(e.target.value)}
                    required
                    className="bg-secondary border-input"
                    data-ocid="log.starttime.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground/80 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    وقت النهاية (اختياري)
                  </Label>
                  <Input
                    type="datetime-local"
                    value={endTimeStr}
                    onChange={(e) => setEndTimeStr(e.target.value)}
                    className="bg-secondary border-input"
                    data-ocid="log.endtime.input"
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
                  disabled={logSession.isPending}
                  data-ocid="log.submit_button"
                >
                  {logSession.isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      جاري الحفظ...
                    </span>
                  ) : (
                    "حفظ الجلسة"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Sessions Table */}
      {!selectedFieldId ? (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="py-16 text-center">
            <Calendar className="w-12 h-12 text-primary mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              اختر حقلاً
            </h3>
            <p className="text-sm text-muted-foreground">
              اختر حقلاً لعرض سجل جلسات الري
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card border-border shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">الجلسات المسجلة</CardTitle>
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
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            ) : !sessions || sessions.length === 0 ? (
              <div className="py-12 text-center" data-ocid="log.empty_state">
                <Droplets className="w-10 h-10 text-primary mx-auto mb-3 opacity-30" />
                <p className="text-sm text-muted-foreground">
                  لا توجد جلسات ري مسجلة
                </p>
              </div>
            ) : (
              <div className="space-y-2" data-ocid="log.table">
                {[...sessions]
                  .sort((a, b) => (a.startTime > b.startTime ? -1 : 1))
                  .map((session, idx) => {
                    const statusStyle = STATUS_STYLES[session.status] ?? "";
                    const StatusIcon =
                      session.status ===
                      Variant_scheduled_active_cancelled_completed.completed
                        ? CheckCircle
                        : session.status ===
                            Variant_scheduled_active_cancelled_completed.cancelled
                          ? XCircle
                          : session.status ===
                              Variant_scheduled_active_cancelled_completed.active
                            ? Loader2
                            : Calendar;
                    return (
                      <div
                        key={session.startTime.toString()}
                        className="flex items-center gap-4 p-3 rounded-xl bg-secondary/30 border border-border/40"
                        data-ocid={`log.item.${idx + 1}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${statusStyle} border`}
                        >
                          <StatusIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-sm font-medium text-foreground">
                              {session.waterAmount.toLocaleString()} لتر
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-[10px] h-4 px-1.5 ${statusStyle} border`}
                            >
                              {STATUS_LABELS[session.status] ?? session.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>
                              {nsToDate(session.startTime).toLocaleString(
                                "ar-SA",
                              )}
                            </span>
                            {session.endTime && (
                              <>
                                <span>—</span>
                                <span>
                                  {nsToDate(session.endTime).toLocaleString(
                                    "ar-SA",
                                  )}
                                </span>
                              </>
                            )}
                          </div>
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
