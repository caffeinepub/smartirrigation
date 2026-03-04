import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@tanstack/react-query";
import { Loader2, LogOut, Pencil, Plus, Shield, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  INGREDIENTS_DB,
  type Ingredient,
  type IngredientStatus,
  STATUS_LABELS,
} from "../../data/ingredients";
import { useActor } from "../../hooks/useActor";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { StatusBadge } from "./StatusBadge";

type AdminIngredient = Ingredient;

const EMPTY_FORM: Omit<AdminIngredient, "id"> = {
  name: "",
  nameEn: "",
  eNumber: "",
  status: "halal",
  source: "",
  category: "",
  description: "",
  usageExamples: [],
};

function IngredientFormDialog({
  open,
  onOpenChange,
  editIngredient,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editIngredient?: AdminIngredient | null;
  onSave: (data: Omit<AdminIngredient, "id">) => void;
}) {
  const [form, setForm] = useState<Omit<AdminIngredient, "id">>(EMPTY_FORM);

  // biome-ignore lint/correctness/useExhaustiveDependencies: open is intentional to reset on reopen
  useEffect(() => {
    if (editIngredient) {
      const { id: _id, ...rest } = editIngredient;
      setForm({ ...rest });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editIngredient, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.name ||
      !form.nameEn ||
      !form.source ||
      !form.category ||
      !form.description
    ) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    onSave(form);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="admin.form.dialog"
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        dir="rtl"
      >
        <DialogHeader>
          <DialogTitle className="text-right">
            {editIngredient ? "تعديل مكوّن" : "إضافة مكوّن جديد"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">الاسم بالعربية *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="مثال: جيلاتين"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nameEn">الاسم بالإنجليزية *</Label>
              <Input
                id="nameEn"
                value={form.nameEn}
                onChange={(e) =>
                  setForm((p) => ({ ...p, nameEn: e.target.value }))
                }
                placeholder="e.g. Gelatin"
                dir="ltr"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="eNumber">رقم E (اختياري)</Label>
              <Input
                id="eNumber"
                value={form.eNumber ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, eNumber: e.target.value }))
                }
                placeholder="مثال: E120"
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label>الحكم *</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, status: v as IngredientStatus }))
                }
              >
                <SelectTrigger data-ocid="admin.status.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["halal", "haram", "mashbouh"] as IngredientStatus[]).map(
                    (s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="source">المصدر *</Label>
              <Input
                id="source"
                value={form.source}
                onChange={(e) =>
                  setForm((p) => ({ ...p, source: e.target.value }))
                }
                placeholder="مثال: نباتي / حيواني"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">الفئة *</Label>
              <Input
                id="category"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
                placeholder="مثال: ملونات / حوافظ"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">تفسير الحكم *</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="اشرح سبب كون هذا المكوّن حلالاً أو حراماً..."
              className="min-h-20 resize-none"
              required
            />
          </div>

          <DialogFooter className="flex gap-2 pt-2">
            <Button
              data-ocid="admin.cancel_button"
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              إلغاء
            </Button>
            <Button
              data-ocid="admin.save_button"
              type="submit"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {editIngredient ? "حفظ التعديلات" : "إضافة المكوّن"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminPage() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const { actor, isFetching } = useActor();

  const { data: isAdmin, isLoading: isAdminLoading } = useQuery({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching && !!identity,
  });

  const [customIngredients, setCustomIngredients] = useState<AdminIngredient[]>(
    [],
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] =
    useState<AdminIngredient | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const allIngredients = [...INGREDIENTS_DB, ...customIngredients];
  const nextId = Math.max(...allIngredients.map((i) => i.id)) + 1;

  const handleSave = (data: Omit<AdminIngredient, "id">) => {
    if (editingIngredient) {
      setCustomIngredients((prev) =>
        prev.map((i) =>
          i.id === editingIngredient.id
            ? { ...data, id: editingIngredient.id }
            : i,
        ),
      );
      toast.success("تم تحديث المكوّن بنجاح");
    } else {
      setCustomIngredients((prev) => [...prev, { ...data, id: nextId }]);
      toast.success("تمت إضافة المكوّن بنجاح");
    }
    setEditingIngredient(null);
  };

  const handleDelete = (id: number) => {
    setCustomIngredients((prev) => prev.filter((i) => i.id !== id));
    setDeleteId(null);
    toast.success("تم حذف المكوّن");
  };

  const handleEdit = (ingredient: AdminIngredient) => {
    setEditingIngredient(ingredient);
    setDialogOpen(true);
  };

  // Loading state
  if (isInitializing || (identity && isAdminLoading)) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div
          data-ocid="admin.loading_state"
          className="flex flex-col items-center gap-3"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">جارٍ التحقق من الصلاحيات...</p>
        </div>
      </main>
    );
  }

  // Not logged in
  if (!identity) {
    return (
      <main className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-card rounded-2xl border border-border/60 shadow-card p-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-xl font-bold text-foreground mb-2">
            لوحة التحكم
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            يجب تسجيل الدخول باستخدام الهوية الرقمية للوصول إلى لوحة التحكم
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold w-full"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جارٍ تسجيل الدخول...
              </>
            ) : (
              "🔐 تسجيل الدخول"
            )}
          </Button>
        </div>
      </main>
    );
  }

  // Logged in but not admin
  if (!isAdmin && !isAdminLoading) {
    return (
      <main className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-card rounded-2xl border border-border/60 shadow-card p-8">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="font-display text-xl font-bold text-foreground mb-2">
            غير مصرح بالوصول
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            هذا الحساب ليس له صلاحيات المشرف. تواصل مع مسؤول النظام.
          </p>
          <p className="text-xs text-muted-foreground mb-6 font-mono bg-muted/60 p-2 rounded">
            {identity.getPrincipal().toString().slice(0, 20)}...
          </p>
          <Button variant="outline" onClick={clear} className="w-full">
            <LogOut className="w-4 h-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">
            لوحة التحكم
          </h1>
          <p className="text-muted-foreground text-sm">
            إدارة قاعدة بيانات المكونات
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
            <Shield className="w-3 h-3 ml-1" />
            مشرف
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={clear}
            className="text-muted-foreground"
          >
            <LogOut className="w-4 h-4 ml-1.5" />
            خروج
          </Button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-halal-bg border border-halal/20 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-halal-text">
            {allIngredients.filter((i) => i.status === "halal").length}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">حلال</div>
        </div>
        <div className="bg-haram-bg border border-haram/20 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-haram-text">
            {allIngredients.filter((i) => i.status === "haram").length}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">حرام</div>
        </div>
        <div className="bg-mashbouh-bg border border-mashbouh/20 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-mashbouh-text">
            {allIngredients.filter((i) => i.status === "mashbouh").length}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">مشبوه</div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-foreground">
          المكونات ({allIngredients.length})
        </h2>
        <Button
          data-ocid="admin.add_button"
          onClick={() => {
            setEditingIngredient(null);
            setDialogOpen(true);
          }}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
          size="sm"
        >
          <Plus className="w-4 h-4 ml-1.5" />
          إضافة مكوّن
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border/60 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40 bg-muted/40">
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs">
                  الاسم
                </th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs hidden sm:table-cell">
                  الاسم الإنجليزي
                </th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs">
                  الفئة
                </th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs">
                  الحكم
                </th>
                <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs">
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {/* Custom ingredients first */}
              {customIngredients.map((ingredient, idx) => (
                <tr
                  key={`custom-${ingredient.id}`}
                  className="hover:bg-muted/30 transition-colors bg-primary/5"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">
                        {ingredient.name}
                      </span>
                      <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded font-medium">
                        جديد
                      </span>
                    </div>
                    {ingredient.eNumber && (
                      <span className="text-xs text-muted-foreground font-mono">
                        {ingredient.eNumber}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                    {ingredient.nameEn}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-accent/60 text-accent-foreground px-2 py-0.5 rounded-full">
                      {ingredient.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ingredient.status} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        data-ocid={`admin.edit_button.${idx + 1}`}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(ingredient)}
                        className="h-7 w-7 p-0 hover:bg-accent"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        data-ocid={`admin.delete_button.${idx + 1}`}
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(ingredient.id)}
                        className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {/* Built-in ingredients */}
              {INGREDIENTS_DB.map((ingredient) => (
                <tr
                  key={ingredient.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground">
                      {ingredient.name}
                    </span>
                    {ingredient.eNumber && (
                      <span className="block text-xs text-muted-foreground font-mono">
                        {ingredient.eNumber}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                    {ingredient.nameEn}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-accent/60 text-accent-foreground px-2 py-0.5 rounded-full">
                      {ingredient.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ingredient.status} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">
                        مدمج
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit dialog */}
      <IngredientFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editIngredient={editingIngredient}
        onSave={handleSave}
      />

      {/* Delete confirm dialog */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            هل أنت متأكد من حذف هذا المكوّن؟ لا يمكن التراجع عن هذا الإجراء.
          </p>
          <DialogFooter className="flex gap-2">
            <Button
              data-ocid="admin.cancel_button"
              variant="outline"
              onClick={() => setDeleteId(null)}
            >
              إلغاء
            </Button>
            <Button
              data-ocid="admin.confirm_button"
              variant="destructive"
              onClick={() => deleteId !== null && handleDelete(deleteId)}
            >
              <Trash2 className="w-4 h-4 ml-1.5" />
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
