"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  EnvelopeSimple,
  GoogleLogo,
  Lightning,
  QrCode,
} from "@phosphor-icons/react";
import {
  createSupabaseBrowserClient,
  isSupabaseClientConfigured,
} from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LoginPage() {
  const router = useRouter();
  const hasSupabase = isSupabaseClientConfigured();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/demo-session", { method: "POST" });
      if (!res.ok) throw new Error("Không thể khởi tạo phiên dùng thử.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã có lỗi xảy ra khi đăng nhập."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể kết nối Google OAuth."
      );
      setLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Vui lòng nhập email của bạn.");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (otpErr) throw otpErr;
      setMessage(
        "Đã gửi link đăng nhập vào email của bạn. Hãy kiểm tra hộp thư!"
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể gửi Magic Link."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="mx-auto flex max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)]"
        >
          <ArrowLeft size={16} weight="bold" />
          Trang chủ
        </Link>
        <ThemeToggle />
      </div>

      <main className="animate-fade-up mx-auto mt-10 max-w-md rounded-[24px] bg-[var(--bg-surface)] p-6 shadow-[0_14px_40px_rgba(28,25,23,0.08)]">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-white">
            <QrCode size={24} weight="bold" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Đăng nhập SnapMenu QR
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Quản lý menu và tải mã QR cho cửa hàng của bạn
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl bg-[var(--status-danger-bg)] px-4 py-3 text-sm text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 rounded-2xl bg-[var(--status-success-bg)] px-4 py-3 text-sm text-[var(--status-success-text)]">
            {message}
          </div>
        )}

        <div className="mt-6 space-y-3">
          {hasSupabase ? (
            <>
              <button
                id="login-google-btn"
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--accent-primary)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <GoogleLogo size={18} weight="bold" />
                Tiếp tục với Google
              </button>

              <div className="relative py-2 text-center text-xs text-[var(--text-muted)]">
                <span className="bg-[var(--bg-surface)] px-3">
                  hoặc nhận link qua Email
                </span>
              </div>

              <form onSubmit={handleMagicLink} className="space-y-3">
                <input
                  id="login-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tenquan@gmail.com"
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                />
                <button
                  id="login-magic-link-btn"
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--bg-surface-muted)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:opacity-85 disabled:opacity-60"
                >
                  <EnvelopeSimple size={18} />
                  Gửi Magic Link
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[var(--bg-surface-muted)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                Đang chạy ở chế độ <strong>Local Demo</strong> (chưa cấu hình
                Supabase). Bạn có thể vào thẳng trang quản lý với dữ liệu mẫu để
                trải nghiệm đầy đủ luồng tạo menu & mã QR.
              </div>
              <button
                id="login-demo-btn"
                type="button"
                disabled={loading}
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(200,75,49,0.28)] transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <Lightning size={18} weight="fill" />
                {loading
                  ? "Đang vào cửa hàng..."
                  : "Vào dùng thử ngay (1 chạm)"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
