import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Leaf, MapPin, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Field, FieldId } from "../backend.d";
import {
  useCreateField,
  useDeleteField,
  useGetAllFields,
  useUpdateField,
} from "../hooks/useQueries";
import FieldFormDialog from "./FieldFormDialog";

interface FieldsProps {
  onOpenField: (id: FieldId) => void;
}

// Crop emoji map for visual flair
const CROP_EMOJI: Record<string, string> = {
  قمح: "🌾",
  طماطم: "🍅",
  زيتون: "🫒",
  ذرة: "🌽",
  بطاطس: "🥔",
  تفاح: "🍎",
  برتقال: "🍊",
  عنب: "🍇",
  خيار: "🥒",
  فلفل: "🫑",
};

function getCropEmoji(cropType: string): string {
  return CROP_EMOJI[cropType] ?? "🌱";
}

export default function Fields({ onOpenField }: FieldsProps) {
  const { data: fields, isLoading } = useGetAllFields();
  const createField = useCreateField();
  const updateField = useUpdateField();
  const deleteField = useDeleteField();

  const [formOpen, setFormOpen] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [deletingFieldId, setDeletingFieldId] = useState<FieldId | null>(null);

  const handleCreate = async (data: {
    name: string;
    area: number;
    cropType: string;
    minMoisture: number;
    maxMoisture: number;
    location: string;
  }) => {
    try {
      await createField.mutateAsync(data);
      toast.success("تم إضافة الحقل بنجاح");
      setFormOpen(false);
    } catch {
      toast.error("فشل في إضافة الحقل");
    }
  };

  const handleUpdate = async (data: {
    name: string;
    area: number;
    cropType: string;
    minMoisture: number;
    maxMoisture: number;
    location: string;
  }) => {
    if (!editingField) return;
    try {
      await updateField.mutateAsync({ fieldId: editingField.id, ...data });
      toast.success("تم تحديث الحقل بنجاح");
      setEditingField(null);
    } catch {
      toast.error("فشل في تحديث الحقل");
    }
  };

  const handleDelete = async () => {
    if (deletingFieldId === null) return;
    try {
      await deleteField.mutateAsync(deletingFieldId);
      toast.success("تم حذف الحقل");
      setDeletingFieldId(null);
    } catch {
      toast.error("فشل في حذف الحقل");
    }
  };

  return (
    <div
      className="p-6 space-y-6"
      style={{ animation: "fadeInUp 0.35s ease-out" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            إدارة الحقول
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {fields?.length ?? 0} حقل مسجل في النظام
          </p>
        </div>
        <Button
          onClick={() => setFormOpen(true)}
          className="gap-2"
          data-ocid="fields.add_button"
        >
          <Plus className="w-4 h-4" />
          إضافة حقل
        </Button>
      </div>

      {/* Fields Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : !fields || fields.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 text-center"
          data-ocid="fields.empty_state"
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5 text-4xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.74 0.19 196 / 0.12), oklch(0.66 0.20 148 / 0.12))",
              border: "1px solid oklch(0.74 0.19 196 / 0.2)",
            }}
          >
            🌱
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            لا توجد حقول بعد
          </h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs leading-relaxed">
            ابدأ بإضافة حقولك الزراعية لمراقبة الرطوبة وجدولة الري الذكي
          </p>
          <Button
            onClick={() => setFormOpen(true)}
            className="gap-2"
            data-ocid="fields.add_button"
          >
            <Plus className="w-4 h-4" />
            إضافة أول حقل
          </Button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          data-ocid="fields.table"
        >
          {fields.map((field, idx) => (
            <Card
              key={field.id.toString()}
              className="border-border overflow-hidden hover:border-primary/35 transition-all cursor-pointer group"
              style={{
                background: "oklch(var(--card))",
                boxShadow:
                  "0 2px 20px -4px rgba(0,0,0,0.32), 0 1px 4px -1px rgba(0,0,0,0.18)",
              }}
              onClick={() => onOpenField(field.id)}
              data-ocid={`fields.item.${idx + 1}`}
            >
              <CardContent className="p-0">
                {/* Card top — crop accent band */}
                <div
                  className="px-5 pt-5 pb-4"
                  style={{
                    background:
                      "linear-gradient(to bottom, oklch(0.74 0.19 196 / 0.05) 0%, transparent 100%)",
                  }}
                >
                  {/* Actions */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{
                          background:
                            "linear-gradient(135deg, oklch(0.66 0.20 148 / 0.18), oklch(0.74 0.19 196 / 0.12))",
                          border: "1px solid oklch(0.66 0.20 148 / 0.25)",
                        }}
                      >
                        {getCropEmoji(field.cropType)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-foreground truncate text-sm leading-snug">
                          {field.name}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{field.location}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mr-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-foreground hover:bg-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingField(field);
                        }}
                        data-ocid={`fields.edit_button.${idx + 1}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingFieldId(field.id);
                        }}
                        data-ocid={`fields.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div
                      className="rounded-lg p-2.5"
                      style={{ background: "oklch(var(--secondary) / 0.5)" }}
                    >
                      <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">
                        المحصول
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Leaf className="w-3 h-3 text-leaf" />
                        <span className="text-xs font-semibold text-foreground">
                          {field.cropType}
                        </span>
                      </div>
                    </div>
                    <div
                      className="rounded-lg p-2.5"
                      style={{ background: "oklch(var(--secondary) / 0.5)" }}
                    >
                      <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">
                        المساحة
                      </div>
                      <div className="text-xs font-semibold text-foreground">
                        {field.area}{" "}
                        <span className="text-muted-foreground font-normal">
                          هكتار
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Moisture range bar */}
                <div
                  className="px-5 py-3.5 border-t"
                  style={{ borderColor: "oklch(var(--border) / 0.4)" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-muted-foreground">
                      نطاق الرطوبة المثالية
                    </span>
                    <span className="text-[10px] font-semibold text-leaf">
                      {field.minMoisture}% — {field.maxMoisture}%
                    </span>
                  </div>
                  {/* Track */}
                  <div className="h-2 rounded-full overflow-hidden bg-secondary/60 relative">
                    {/* Ideal range fill */}
                    <div
                      className="absolute h-full rounded-full"
                      style={{
                        right: `${field.minMoisture}%`,
                        width: `${field.maxMoisture - field.minMoisture}%`,
                        background:
                          "linear-gradient(to left, oklch(0.72 0.19 148 / 0.8), oklch(0.72 0.19 148 / 0.4))",
                      }}
                    />
                  </div>
                  {/* 0 / 50 / 100 labels */}
                  <div className="flex justify-between mt-1">
                    <span className="text-[9px] text-muted-foreground/50">
                      0%
                    </span>
                    <span className="text-[9px] text-muted-foreground/50">
                      50%
                    </span>
                    <span className="text-[9px] text-muted-foreground/50">
                      100%
                    </span>
                  </div>
                </div>

                {/* Card footer CTA */}
                <div
                  className="flex items-center justify-between px-5 py-3 border-t group-hover:bg-primary/5 transition-colors"
                  style={{ borderColor: "oklch(var(--border) / 0.4)" }}
                >
                  <span className="text-xs text-muted-foreground/60">
                    عرض البيانات والقراءات
                  </span>
                  <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <FieldFormDialog
        open={formOpen || !!editingField}
        onClose={() => {
          setFormOpen(false);
          setEditingField(null);
        }}
        onSubmit={editingField ? handleUpdate : handleCreate}
        initialData={editingField}
        isPending={createField.isPending || updateField.isPending}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={deletingFieldId !== null}
        onOpenChange={(o) => !o && setDeletingFieldId(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          dir="rtl"
          data-ocid="fields.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              حذف الحقل
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              هل أنت متأكد من حذف هذا الحقل؟ سيتم حذف جميع البيانات المرتبطة به
              ولا يمكن التراجع.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel data-ocid="fields.delete.cancel_button">
              إلغاء
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="fields.delete.confirm_button"
            >
              {deleteField.isPending ? "جاري الحذف..." : "حذف الحقل"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
