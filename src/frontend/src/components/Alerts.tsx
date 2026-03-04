import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Bell, BellOff, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  nsToDate,
  useGetAllAlerts,
  useGetAllFields,
  useMarkAlertAsRead,
} from "../hooks/useQueries";

export default function Alerts() {
  const { data: alerts, isLoading } = useGetAllAlerts();
  const { data: fields } = useGetAllFields();
  const markRead = useMarkAlertAsRead();

  const getFieldName = (fieldId: bigint) =>
    fields?.find((f) => f.id === fieldId)?.name ?? `حقل #${fieldId}`;

  const handleMarkRead = async (alertId: bigint, fieldId: bigint) => {
    try {
      await markRead.mutateAsync({ alertId, fieldId });
      toast.success("تم تحديد التنبيه كمقروء");
    } catch {
      toast.error("فشل في تحديث التنبيه");
    }
  };

  const handleMarkAllRead = async () => {
    if (!alerts) return;
    const unread = alerts.filter((a) => !a.isRead);
    await Promise.all(
      unread.map((a) =>
        markRead.mutateAsync({ alertId: a.id, fieldId: a.fieldId }),
      ),
    );
    toast.success(`تم تحديد ${unread.length} تنبيه كمقروء`);
  };

  const unreadAlerts = alerts?.filter((a) => !a.isRead) ?? [];
  const readAlerts = alerts?.filter((a) => a.isRead) ?? [];

  const AlertItem = ({
    alert,
    idx,
  }: { alert: NonNullable<typeof alerts>[number]; idx: number }) => (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
        !alert.isRead
          ? "bg-primary/5 border-primary/20"
          : "bg-secondary/30 border-border/40 opacity-70"
      }`}
      data-ocid={`alerts.item.${idx + 1}`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
          !alert.isRead
            ? "bg-amber-soft border border-amber/30"
            : "bg-secondary border border-border/40"
        }`}
      >
        {!alert.isRead ? (
          <AlertTriangle className="w-4 h-4 text-amber" />
        ) : (
          <CheckCircle className="w-4 h-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-sm font-medium ${!alert.isRead ? "text-foreground" : "text-muted-foreground"}`}
            >
              {alert.message}
            </span>
            {!alert.isRead && (
              <span className="w-1.5 h-1.5 rounded-full bg-destructive pulse-critical flex-shrink-0 mt-1" />
            )}
          </div>
          {!alert.isRead && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleMarkRead(alert.id, alert.fieldId)}
              disabled={markRead.isPending}
              className="h-6 px-2 text-[10px] text-primary hover:text-primary flex-shrink-0"
              data-ocid={`alerts.markread_button.${idx + 1}`}
            >
              تحديد كمقروء
            </Button>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Badge variant="outline" className="text-[10px] h-4 px-1.5 bg-card">
            {getFieldName(alert.fieldId)}
          </Badge>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {nsToDate(alert.timestamp).toLocaleString("ar-SA")}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">التنبيهات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unreadAlerts.length} تنبيه غير مقروء من أصل {alerts?.length ?? 0}
          </p>
        </div>
        {unreadAlerts.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={markRead.isPending}
            className="gap-2 text-xs"
            data-ocid="alerts.markall_button"
          >
            <BellOff className="w-3.5 h-3.5" />
            تحديد الكل كمقروء
          </Button>
        )}
      </div>

      <Tabs defaultValue="unread">
        <TabsList className="bg-secondary border border-border">
          <TabsTrigger
            value="unread"
            className="text-xs data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
            data-ocid="alerts.unread.tab"
          >
            <Bell className="w-3.5 h-3.5 ml-1.5" />
            غير مقروء ({unreadAlerts.length})
          </TabsTrigger>
          <TabsTrigger
            value="all"
            className="text-xs data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
            data-ocid="alerts.all.tab"
          >
            الكل ({alerts?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger
            value="read"
            className="text-xs data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
            data-ocid="alerts.read.tab"
          >
            مقروء ({readAlerts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unread" className="mt-4">
          <Card className="bg-card border-border shadow-card">
            <CardContent className="p-4">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : unreadAlerts.length === 0 ? (
                <div
                  className="py-12 text-center"
                  data-ocid="alerts.empty_state"
                >
                  <CheckCircle className="w-12 h-12 text-leaf mx-auto mb-3 opacity-50" />
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    لا توجد تنبيهات جديدة
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    كل شيء على ما يرام!
                  </p>
                </div>
              ) : (
                <div className="space-y-2" data-ocid="alerts.list">
                  {unreadAlerts.map((alert, idx) => (
                    <AlertItem
                      key={alert.id.toString()}
                      alert={alert}
                      idx={idx}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="mt-4">
          <Card className="bg-card border-border shadow-card">
            <CardContent className="p-4">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : !alerts || alerts.length === 0 ? (
                <div
                  className="py-12 text-center"
                  data-ocid="alerts.empty_state"
                >
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
                  <p className="text-sm text-muted-foreground">
                    لا توجد تنبيهات
                  </p>
                </div>
              ) : (
                <div className="space-y-2" data-ocid="alerts.list">
                  {[...alerts]
                    .sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1))
                    .map((alert, idx) => (
                      <AlertItem
                        key={alert.id.toString()}
                        alert={alert}
                        idx={idx}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="read" className="mt-4">
          <Card className="bg-card border-border shadow-card">
            <CardContent className="p-4">
              {readAlerts.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-muted-foreground">
                    لا توجد تنبيهات مقروءة
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {readAlerts
                    .sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1))
                    .map((alert, idx) => (
                      <AlertItem
                        key={alert.id.toString()}
                        alert={alert}
                        idx={idx}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
