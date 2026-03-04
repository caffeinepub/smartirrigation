import { Button } from "@/components/ui/button";
import { Droplets, Leaf, Thermometer, Wifi } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-10"
          style={{
            background:
              "radial-gradient(circle, oklch(0.65 0.2 148) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-10"
          style={{
            background:
              "radial-gradient(circle, oklch(0.72 0.18 195) 0%, transparent 70%)",
          }}
        />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.94 0.018 155) 1px, transparent 1px), linear-gradient(90deg, oklch(0.94 0.018 155) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-5 shadow-glow overflow-hidden">
            <img
              src="/assets/generated/irrigation-logo-transparent.dim_120x120.png"
              alt="الري الذكي"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            الري الذكي
          </h1>
          <p className="text-muted-foreground text-sm">
            Smart Irrigation Management System
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-8 shadow-card">
          <h2 className="text-xl font-semibold text-foreground mb-1 text-center">
            مرحباً بك
          </h2>
          <p className="text-muted-foreground text-sm text-center mb-8">
            قم بتسجيل الدخول للوصول إلى لوحة التحكم
          </p>

          {/* Features list */}
          <div className="space-y-3 mb-8">
            {[
              {
                icon: Droplets,
                label: "مراقبة الرطوبة في الوقت الفعلي",
                color: "text-water",
              },
              {
                icon: Leaf,
                label: "إدارة الحقول والمحاصيل",
                color: "text-leaf",
              },
              {
                icon: Thermometer,
                label: "قراءات درجات الحرارة",
                color: "text-amber",
              },
              {
                icon: Wifi,
                label: "جدولة الري الآلية",
                color: "text-primary",
              },
            ].map(({ icon: Icon, label, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 text-sm text-foreground/80"
              >
                <div
                  className={`w-8 h-8 rounded-lg bg-card flex items-center justify-center ${color} border border-border/50 flex-shrink-0`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-12 text-base font-semibold rounded-xl shadow-glow"
            data-ocid="auth.primary_button"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                جاري تسجيل الدخول...
              </span>
            ) : (
              "تسجيل الدخول"
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground mt-4">
            يستخدم النظام تقنية Internet Identity الآمنة
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()} — بُني بـ ❤️ باستخدام{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
