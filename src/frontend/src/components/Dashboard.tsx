import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Droplets,
  Leaf,
  Plus,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { Page } from "../App";
import type { FieldId } from "../backend.d";
import { useGetAllAlerts, useGetAllFields } from "../hooks/useQueries";
import MoistureGauge, {
  getMoistureColor,
  getMoistureStatus,
} from "./MoistureGauge";

// Sample mock fields so dashboard looks populated on first load
const MOCK_FIELDS = [
  {
    id: BigInt(1),
    name: "حقل القمح الشمالي",
    cropType: "قمح",
    area: 5.2,
    minMoisture: 45,
    maxMoisture: 75,
    location: "المنطقة الشمالية",
    lastMoisture: 62,
  },
  {
    id: BigInt(2),
    name: "مزرعة الطماطم",
    cropType: "طماطم",
    area: 2.8,
    minMoisture: 55,
    maxMoisture: 80,
    location: "القطاع B",
    lastMoisture: 38,
  },
  {
    id: BigInt(3),
    name: "بستان الزيتون",
    cropType: "زيتون",
    area: 8.5,
    minMoisture: 30,
    maxMoisture: 60,
    location: "التلال الغربية",
    lastMoisture: 22,
  },
  {
    id: BigInt(4),
    name: "حقل الذرة الجنوبي",
    cropType: "ذرة",
    area: 4.1,
    minMoisture: 50,
    maxMoisture: 70,
    location: "المنطقة الجنوبية",
    lastMoisture: 65,
  },
];

interface DashboardProps {
  onNavigateToField: (fieldId: FieldId, page: Page) => void;
  onNavigate: (page: Page) => void;
}

interface StatCardProps {
  title: string;
  value: string | number;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  iconBg: string;
  iconColor: string;
  valueColor: string;
  trend?: string;
}

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  accentClass,
  iconBg,
  iconColor,
  valueColor,
  trend,
}: StatCardProps) {
  return (
    <Card
      className={`bg-card border-border overflow-hidden relative ${accentClass}`}
      style={{
        boxShadow:
          "0 2px 20px -4px rgba(0,0,0,0.35), 0 1px 4px -1px rgba(0,0,0,0.2)",
      }}
    >
      {/* Subtle shimmer overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg, white 0%, transparent 50%, white 100%)",
        }}
      />
      <CardContent className="p-5 relative">
        <div className="flex items-start justify-between mb-4">
          <div
            className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center`}
            style={{ boxShadow: "0 4px 14px -4px currentColor" }}
          >
            <Icon className={`${iconColor} w-5 h-5`} />
          </div>
          {trend && (
            <div className="flex items-center gap-1 text-[10px] text-leaf bg-leaf rounded-full px-2 py-0.5">
              <TrendingUp style={{ width: 10, height: 10 }} />
              {trend}
            </div>
          )}
        </div>
        <div
          className={`text-3xl font-bold tracking-tight ${valueColor} mb-0.5 leading-none`}
        >
          {value}
        </div>
        <div className="text-xs font-medium text-foreground/80 mt-1.5">
          {title}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard({
  onNavigateToField,
  onNavigate,
}: DashboardProps) {
  const { data: fields, isLoading: fieldsLoading } = useGetAllFields();
  const { data: alerts } = useGetAllAlerts();

  const displayFields = fields && fields.length > 0 ? fields : MOCK_FIELDS;
  const isMock = !fields || fields.length === 0;

  const unreadAlerts = alerts?.filter((a) => !a.isRead).length ?? 0;
  const totalFields = displayFields.length;
  const needsIrrigation = displayFields.filter((f) => {
    const moisture = isMock ? (f as (typeof MOCK_FIELDS)[0]).lastMoisture : 0;
    const status = getMoistureStatus(moisture, f.minMoisture, f.maxMoisture);
    return status !== "ok";
  }).length;

  return (
    <div
      className="p-6 space-y-6"
      style={{ animation: "fadeInUp 0.35s ease-out" }}
    >
      {/* ── Page Header ─────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            لوحة التحكم
          </h1>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            نظرة شاملة على حقولك وحالة الري
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("sensors")}
            className="gap-1.5 text-xs h-8 border-border hover:border-primary/50"
            data-ocid="dashboard.sensors.button"
          >
            <Plus className="w-3.5 h-3.5" />
            قراءة جديدة
          </Button>
          <Button
            size="sm"
            onClick={() => onNavigate("log")}
            className="gap-1.5 text-xs h-8"
            data-ocid="dashboard.irrigation.button"
          >
            <Zap className="w-3.5 h-3.5" />
            بدء الري
          </Button>
        </div>
      </div>

      {/* ── Stat Cards ──────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="إجمالي الحقول"
          value={totalFields}
          sub="حقل مسجل في النظام"
          icon={Leaf}
          accentClass="stat-card-leaf"
          iconBg="bg-leaf"
          iconColor="text-leaf"
          valueColor="text-leaf"
          trend="+2 هذا الشهر"
        />
        <StatCard
          title="تنبيهات نشطة"
          value={unreadAlerts}
          sub="تنبيه يحتاج مراجعة"
          icon={AlertTriangle}
          accentClass="stat-card-amber"
          iconBg="bg-amber-soft"
          iconColor="text-amber"
          valueColor="text-amber"
        />
        <StatCard
          title="المياه اليوم"
          value="2,450"
          sub="لتر مُستهلَك اليوم"
          icon={Droplets}
          accentClass="stat-card-water"
          iconBg="bg-water"
          iconColor="text-water"
          valueColor="text-water"
        />
        <StatCard
          title="تحتاج ري"
          value={needsIrrigation}
          sub="حقل بمستوى رطوبة منخفض"
          icon={Activity}
          accentClass="stat-card-primary"
          iconBg="bg-primary/15"
          iconColor="text-primary"
          valueColor="text-primary"
        />
      </div>

      {/* ── Fields Status ────────────────────────────────── */}
      <Card
        className="bg-card border-border overflow-hidden"
        style={{ boxShadow: "0 2px 20px -4px rgba(0,0,0,0.35)" }}
      >
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold tracking-tight">
              حالة الحقول
            </CardTitle>
            {isMock && (
              <p className="text-[10px] text-muted-foreground mt-0.5">
                بيانات تجريبية — أضف حقولك للبدء
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("fields")}
            className="gap-1 text-xs text-primary hover:text-primary h-7"
            data-ocid="dashboard.fields.link"
          >
            عرض الكل
            <ArrowLeft className="w-3 h-3" />
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {fieldsLoading ? (
            <div className="space-y-px px-4 pb-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[68px] rounded-lg" />
              ))}
            </div>
          ) : (
            <div data-ocid="dashboard.fields.list">
              {displayFields.map((field, idx) => {
                const moisture = isMock
                  ? (field as (typeof MOCK_FIELDS)[0]).lastMoisture
                  : 50;
                const status = getMoistureStatus(
                  moisture,
                  field.minMoisture,
                  field.maxMoisture,
                );
                const colors = getMoistureColor(status);
                const isLast = idx === displayFields.length - 1;

                const statusLabel = {
                  ok: "رطوبة مثالية",
                  low: "رطوبة منخفضة",
                  critical: "رطوبة حرجة",
                }[status];

                const rowBg = {
                  ok: "row-ok",
                  low: "row-low",
                  critical: "row-critical",
                }[status];

                const badgeClass = {
                  ok: "bg-moisture-ok border-moisture-ok moisture-ok",
                  low: "bg-moisture-low border-moisture-low moisture-low",
                  critical:
                    "bg-moisture-critical border-moisture-critical moisture-critical",
                }[status];

                return (
                  <button
                    type="button"
                    key={field.id.toString()}
                    className={`w-full text-right flex items-center gap-4 px-5 py-3.5 transition-all group hover:bg-primary/5 ${rowBg} ${!isLast ? "border-b border-border/30" : ""}`}
                    onClick={() => onNavigateToField(field.id, "sensors")}
                    data-ocid={`dashboard.field.item.${idx + 1}`}
                  >
                    {/* Moisture gauge */}
                    <MoistureGauge
                      value={moisture}
                      min={field.minMoisture}
                      max={field.maxMoisture}
                      size={52}
                      showLabel={false}
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm text-foreground truncate">
                          {field.name}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] h-4 px-1.5 py-0 ${badgeClass} border flex-shrink-0 gap-1`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full inline-block ${
                              status === "critical"
                                ? "pulse-critical"
                                : status === "low"
                                  ? "pulse-warn"
                                  : "pulse-ok"
                            }`}
                            style={{ backgroundColor: colors.stroke }}
                          />
                          {statusLabel}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Leaf className="w-3 h-3 text-leaf opacity-70" />
                          {field.cropType}
                        </span>
                        <span className="opacity-60">·</span>
                        <span>{field.area} هـ</span>
                        <span className="opacity-60">·</span>
                        <span className="text-[11px]">{field.location}</span>
                      </div>
                    </div>

                    {/* Moisture value + arrow */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-left">
                        <div
                          className="text-lg font-bold leading-none"
                          style={{ color: colors.text }}
                        >
                          {Math.round(moisture)}%
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          رطوبة
                        </div>
                      </div>
                      <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Quick Action Cards ───────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Alerts card */}
        <Card className="bg-card border-border hover:border-amber/30 transition-colors overflow-hidden group">
          <button
            type="button"
            className="w-full text-right"
            onClick={() => onNavigate("alerts")}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-soft flex items-center justify-center">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    آخر التنبيهات
                  </span>
                </div>
                <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-amber transition-colors" />
              </div>
              {alerts && alerts.length > 0 ? (
                <div className="space-y-1.5">
                  {alerts.slice(0, 3).map((alert) => (
                    <div
                      key={alert.id.toString()}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${!alert.isRead ? "bg-destructive pulse-critical" : "bg-muted-foreground/40"}`}
                      />
                      <span className="truncate leading-relaxed">
                        {alert.message}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  لا توجد تنبيهات نشطة
                </p>
              )}
            </CardContent>
          </button>
        </Card>

        {/* Schedule card */}
        <Card className="bg-card border-border hover:border-primary/30 transition-colors overflow-hidden group">
          <button
            type="button"
            className="w-full text-right"
            onClick={() => onNavigate("schedule")}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-water flex items-center justify-center">
                    <Droplets className="w-3.5 h-3.5 text-water" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    جدول الري
                  </span>
                </div>
                <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                اضبط جداول الري الأسبوعية وأوقات التشغيل لكل حقل
              </p>
            </CardContent>
          </button>
        </Card>

        {/* Recommendations card */}
        <Card className="bg-card border-border hover:border-leaf/30 transition-colors overflow-hidden group">
          <button
            type="button"
            className="w-full text-right"
            onClick={() => onNavigate("recommendations")}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-leaf flex items-center justify-center">
                    <Activity className="w-3.5 h-3.5 text-leaf" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    توصيات ذكية
                  </span>
                </div>
                <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-leaf transition-colors" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                توصيات مخصصة لكل حقل بناءً على بيانات الحساسات
              </p>
            </CardContent>
          </button>
        </Card>
      </div>
    </div>
  );
}
