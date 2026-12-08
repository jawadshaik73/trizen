import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { parseApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { loginFormSchema } from '../utils/validation';
import {
  ArrowTrailIcon,
  BrandEmblem,
  MoonCrescentIcon,
  SparkNoteIcon,
  SunCraftIcon,
} from '../components/icons/CustomIcons';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/ToastProvider';

const SHOW_DEMO_PANEL =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';

const DEMO_ACCOUNTS = [
  {
    label: 'Admin Reviewer',
    email: 'admin@craftbridge.io',
    pass: 'Admin@12345',
    badge: 'Admin',
  },
  {
    label: 'Provider (Draft)',
    email: 'meera.desai@craftbridge.io',
    pass: 'Provider@123',
    badge: 'Draft',
  },
  {
    label: 'Provider (Rejected)',
    email: 'sana.qureshi@craftbridge.io',
    pass: 'Provider@123',
    badge: 'Remarks',
  },
  {
    label: 'Provider (Approved)',
    email: 'arjun.mehta@craftbridge.io',
    pass: 'Provider@123',
    badge: 'Verified',
  },
];

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrs: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'email') nextErrs.email = issue.message;
        if (issue.path[0] === 'password') nextErrs.password = issue.message;
      }
      setErrors(nextErrs);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const session = await login(email, password);
      showToast('Signed in successfully', `Welcome back, ${session.user.name}`, 'success');
      navigate(session.user.role === 'admin' ? '/admin' : '/provider', { replace: true });
    } catch (err) {
      const apiErr = parseApiError(err, 'Invalid credentials');
      showToast('Sign-in failed', apiErr.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleToken = async (idToken: string) => {
    try {
      const session = await loginWithGoogle(idToken);
      showToast('Signed in with Google', `Welcome, ${session.user.name}`, 'success');
      navigate(session.user.role === 'admin' ? '/admin' : '/provider', { replace: true });
    } catch (err) {
      showToast('Google Sign-In failed', parseApiError(err).message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-canvas-light px-4 py-8 dark:bg-canvas-dark sm:px-6">
      <div className="mx-auto flex max-w-4xl items-center justify-between pb-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-xl p-1">
          <BrandEmblem className="text-spruce dark:text-spruce-mint" size={34} />
          <span className="font-display text-lg font-bold text-[#1C1917] dark:text-[#F5F2EC]">
            CraftBridge
          </span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stoneborder-light bg-surface-light px-3 py-2 text-xs font-semibold text-[#1C1917] dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC]"
        >
          {theme === 'light' ? <MoonCrescentIcon size={16} /> : <SunCraftIcon size={16} />}
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </div>

      <div className={`mx-auto grid gap-6 ${SHOW_DEMO_PANEL ? 'max-w-4xl lg:grid-cols-12' : 'max-w-xl'}`}>
        <Card className={`space-y-6 ${SHOW_DEMO_PANEL ? 'lg:col-span-7' : ''}`}>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
              Sign in to CraftBridge
            </h1>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
              Access your Service Provider onboarding profile or Admin Verification workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="you@domain.com"
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={submitting}
              rightIcon={<ArrowTrailIcon size={16} />}
            >
              Sign In
            </Button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-stoneborder-light dark:border-stoneborder-dark" />
            <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Or
            </span>
            <div className="flex-grow border-t border-stoneborder-light dark:border-stoneborder-dark" />
          </div>

          <GoogleSignInButton onSuccessToken={handleGoogleToken} />

          <p className="text-center text-sm text-[#57534E] dark:text-[#A8A29E]">
            New service provider?{' '}
            <Link
              to="/register"
              className="font-bold text-spruce underline decoration-spruce/40 underline-offset-4 hover:text-spruce-hover dark:text-spruce-mint"
            >
              Create Provider Account
            </Link>
          </p>
        </Card>

        {/* Quick Demo Access (Disabled in production builds unless VITE_ENABLE_DEMO_LOGIN=true) */}
        {SHOW_DEMO_PANEL && (
          <Card className="flex flex-col justify-between gap-4 bg-sand-light/60 lg:col-span-5 dark:bg-sand-dark/60">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-bold text-terracotta dark:bg-[#3E1F16] dark:text-terracotta-coral">
                <SparkNoteIcon size={14} />
                <span>Seeded Demo Accounts</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                One-Click Credential Fill
              </h2>
              <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                Click any persona below to populate the login form and explore both Provider and Admin
                workflows immediately.
              </p>

              <div className="space-y-2 pt-1">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setErrors({});
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border border-stoneborder-light bg-surface-light p-3 text-left transition-colors hover:border-spruce dark:border-stoneborder-dark dark:bg-surface-dark dark:hover:border-spruce-mint"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                        {acc.label}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#78716C] dark:text-[#A8A29E]">
                        {acc.email}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-spruce-soft px-2.5 py-0.5 text-[11px] font-bold text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
                      {acc.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">
              Admin accounts are seeded securely; public registration creates Service Provider accounts.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};
