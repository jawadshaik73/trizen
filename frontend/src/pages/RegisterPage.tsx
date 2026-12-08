import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { parseApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { registerFormSchema } from '../utils/validation';
import {
  ArrowTrailIcon,
  BrandEmblem,
  MoonCrescentIcon,
  SunCraftIcon,
} from '../components/icons/CustomIcons';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/ToastProvider';

export const RegisterPage: React.FC = () => {
  const { register, loginWithGoogle } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = registerFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || '');
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setErrors(nextErrs);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await register({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
      });
      showToast(
        'Welcome to CraftBridge!',
        `Application ${res.profile?.applicationCode || ''} created.`,
        'success'
      );
      navigate('/provider/profile', { replace: true });
    } catch (err) {
      const apiErr = parseApiError(err, 'Registration failed');
      showToast('Registration failed', apiErr.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleToken = async (idToken: string) => {
    try {
      const session = await loginWithGoogle(idToken);
      showToast('Signed up with Google', `Welcome, ${session.user.name}`, 'success');
      navigate('/provider', { replace: true });
    } catch (err) {
      showToast('Google Sign-In failed', parseApiError(err).message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-canvas-light px-4 py-8 dark:bg-canvas-dark sm:px-6">
      <div className="mx-auto flex max-w-xl items-center justify-between pb-6">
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

      <Card className="mx-auto max-w-xl space-y-6">
        <div>
          <span className="inline-flex rounded-full bg-spruce-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
            Service Provider Application
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
            Create your provider account
          </h1>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
            Register once to complete your trade profile, upload credentials, and track approval status.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            required
            placeholder="e.g. Priya Nair"
            value={form.name}
            error={errors.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="priya@example.com"
              value={form.email}
              error={errors.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              error={errors.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Password"
              type="password"
              required
              placeholder="Min 8 characters"
              value={form.password}
              error={errors.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Input
              label="Confirm Password"
              type="password"
              required
              placeholder="Re-enter password"
              value={form.confirmPassword}
              error={errors.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={submitting}
            rightIcon={<ArrowTrailIcon size={16} />}
          >
            Register & Start Onboarding
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-stoneborder-light dark:border-stoneborder-dark" />
          <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Or
          </span>
          <div className="flex-grow border-t border-stoneborder-light dark:border-stoneborder-dark" />
        </div>

        <GoogleSignInButton onSuccessToken={handleGoogleToken} label="Sign up with Google" />

        <p className="text-center text-sm text-[#57534E] dark:text-[#A8A29E]">
          Already registered?{' '}
          <Link
            to="/login"
            className="font-bold text-spruce underline decoration-spruce/40 underline-offset-4 hover:text-spruce-hover dark:text-spruce-mint"
          >
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
};
