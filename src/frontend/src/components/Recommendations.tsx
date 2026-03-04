import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Clock,
  Droplets,
  Lightbulb,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { FieldId } from "../backend.d";
import {
  nsToDate,
  useGetAllFields,
  useGetRecommendations,
} from "../hooks/useQueries";
import FieldSelector from "./FieldSelector";
import { getMoistureColor, getMoistureStatus } from "./MoistureGauge";

interface RecommendationsProps {
  selectedFieldId: FieldId | null;
  onSelectField: (id: FieldId) => void;
}

function getMoistureIcon(level: number, min: number, max: number) {
  if (level > max) return TrendingUp;
  if (level < min) return TrendingDown;
  return Minus;
}

export default function Recommendations({
  selectedFieldId,
  onSelectField,
}: RecommendationsProps) {
  const { data: fields } = useGetAllFields();
  const { data: recommendations, isLoading } =
    useGetRecommendations(selectedFieldId);

  const selectedField = fields?.find((f) => f.id === selectedFieldId);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">التوصيات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            توصيات ذكية مبنية على بيانات الحساسات
          </p>
        </div>
        <FieldSelector
          value={selectedFieldId}
          onChange={onSelectField}
          ocid="recommendations.field.select"
        />
      </div>

      {!selectedFieldId ? (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="py-16 text-center">
            <Lightbulb className="w-12 h-12 text-primary mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              اختر حقلاً
            </h3>
            <p className="text-sm text-muted-foreground">
              اختر حقلاً لعرض التوصيات الخاصة به
            </p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : !recommendations || recommendations.length === 0 ? (
        <Card className="bg-card border-border shadow-card">
          <CardContent
            className="py-16 text-center"
            data-ocid="recommendations.empty_state"
          >
            <Lightbulb className="w-12 h-12 text-primary mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              لا توجد توصيات بعد
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              سيتم توليد التوصيات تلقائياً بعد تسجيل قراءات الحساسات
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Field info card */}
          {selectedField && (
            <Card className="bg-card border-primary/20 shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-foreground">
                      {selectedField.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {selectedField.cropType} — {selectedField.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">
                      نطاق الرطوبة
                    </div>
                    <div className="text-sm font-medium text-primary">
                      {selectedField.minMoisture}% — {selectedField.maxMoisture}
                      %
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations list */}
          <div className="space-y-3">
            {[...recommendations]
              .sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1))
              .map((rec, idx) => {
                const status = selectedField
                  ? getMoistureStatus(
                      rec.moistureLevel,
                      selectedField.minMoisture,
                      selectedField.maxMoisture,
                    )
                  : "ok";
                const colors = getMoistureColor(status);
                const Icon = selectedField
                  ? getMoistureIcon(
                      rec.moistureLevel,
                      selectedField.minMoisture,
                      selectedField.maxMoisture,
                    )
                  : Lightbulb;

                return (
                  <Card
                    key={rec.timestamp.toString()}
                    className="bg-card border-border shadow-card"
                    data-ocid={`recommendations.item.${idx + 1}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        {/* Moisture indicator */}
                        <div
                          className="w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border"
                          style={{
                            backgroundColor: colors.bg,
                            borderColor: `${colors.stroke}50`,
                          }}
                        >
                          <Icon
                            className="w-5 h-5"
                            style={{ color: colors.text }}
                          />
                          <span
                            className="text-[10px] font-bold mt-0.5"
                            style={{ color: colors.text }}
                          >
                            {rec.moistureLevel.toFixed(0)}%
                          </span>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge
                                variant="outline"
                                className="text-[10px] h-5 px-2"
                                style={{
                                  backgroundColor: colors.bg,
                                  borderColor: `${colors.stroke}50`,
                                  color: colors.text,
                                }}
                              >
                                <Droplets className="w-2.5 h-2.5 ml-0.5" />
                                {status === "ok"
                                  ? "مستوى مثالي"
                                  : status === "low"
                                    ? "رطوبة منخفضة"
                                    : "رطوبة حرجة"}
                              </Badge>
                            </div>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1 flex-shrink-0">
                              <Clock className="w-3 h-3" />
                              {nsToDate(rec.timestamp).toLocaleDateString(
                                "ar-SA",
                              )}
                            </span>
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">
                            {rec.recommendation}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
