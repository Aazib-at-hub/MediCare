import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowLeft, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_ADMIN_CREDENTIALS } from '../../data/seedData';
import { BrandLogo } from '../../components/ui/BrandLogo';

export function AdminLoginPage() {
  const { authUser, login, pharmacy, dataMode } = usePharmacy();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ??
    '/admin';

  const [email, setEmail] = useState(DEMO_ADMIN_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_ADMIN_CREDENTIALS.password);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (authUser) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error ?? 'Unable to sign in.');
      return;
    }

    showToast({
      type: 'success',
      title: 'Signed in to Admin Console',
      description: `Welcome back, ${DEMO_ADMIN_CREDENTIALS.name}.`,
    });
    navigate(from, { replace: true });
  };

  const handleDemoLogin = async () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
    setFormError(null);
    setSubmitting(true);
    const result = await login(
      DEMO_ADMIN_CREDENTIALS.email,
      DEMO_ADMIN_CREDENTIALS.password
    );
    setSubmitting(false);
    if (result.ok) {
      showToast({
        type: 'success',
        title: 'Demo Admin session started',
        description: 'Changes are saved locally in your browser.',
      });
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-subtle px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo
              name={pharmacy?.name ?? 'MediCare Pharmacy'}
              tagline="Admin Inventory Console"
            />
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Admin Sign In
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage medicines, pharmacy profile, updates &amp; QR posters.
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-emerald-brand">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>

          {dataMode === 'demo' && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-mint-soft/80 p-4 text-xs text-emerald-950">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Sales Demo Mode Credentials
              </div>
              <div className="mt-2 space-y-1 font-mono text-[11px]">
                <p>
                  <span className="text-emerald-800/75">Email:</span>{' '}
                  {DEMO_ADMIN_CREDENTIALS.email}
                </p>
                <p>
                  <span className="text-emerald-800/75">Password:</span>{' '}
                  {DEMO_ADMIN_CREDENTIALS.password}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleDemoLogin()}
                disabled={submitting}
                className="mt-3 w-full rounded-xl bg-emerald-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-brand-hover disabled:opacity-60"
              >
                Sign in with Demo Admin (One-Click)
              </button>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
                  placeholder="admin@pharmacy.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-500">
            Protected routes use Supabase Auth when configured via environment variables,
            or local session persistence in Demo Mode. No service-role keys are exposed.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-brand"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Public Pharmacy Website
          </Link>
        </div>
      </div>
    </div>
  );
}
