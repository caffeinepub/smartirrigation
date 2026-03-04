export function HalalFooter() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="border-t border-border/40 bg-secondary/30 mt-12">
      <div className="max-w-5xl mx-auto px-4 py-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {year}. صُنع بـ ❤️ باستخدام{" "}
          <a
            href={utmLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          المعلومات الواردة للاسترشاد فقط — استشر عالماً متخصصاً للفتاوى الشرعية
          الرسمية
        </p>
      </div>
    </footer>
  );
}
