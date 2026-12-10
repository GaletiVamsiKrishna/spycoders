import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info, LogIn } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FormField, TextInput } from '@/components/forms/FormField';
import { useAuth } from '@/features/auth/AuthContext';
import { loginSchema } from '@/features/auth/authSchemas';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { DEMO_CREDENTIALS } from '@/services/authService';

/**
 * [Topic 9]  React Hook Form + Zod: register() connects inputs, handleSubmit() validates
 *            first and only calls onSubmit with valid data.
 * [Topic 15] try/catch in the async submit handler → server error shown with setError('root').
 * [Topic 6]  After login we navigate back to the page the user originally wanted.
 */
export default function LoginPage() {
  useDocumentTitle('Login');
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from ?? '/';

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  async function onSubmit(values) {
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setError('root', { message: error.message });
    }
  }

  function fillDemoAccount() {
    setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true });
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to track orders and check out faster.</p>

        {location.state?.from && (
          <p className="mt-4 rounded-md bg-brand-50 p-3 text-sm text-brand-800 dark:bg-slate-800 dark:text-brand-200">
            Please log in to continue to <strong>{location.state.from}</strong>.
          </p>
        )}

        {/* noValidate: let Zod do the validation instead of the browser's built-in bubbles */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          {errors.root && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
              {errors.root.message}
            </p>
          )}
          <FormField label="Email" htmlFor="login-email" error={errors.email}>
            <TextInput id="login-email" type="email" autoComplete="email" invalid={!!errors.email} {...register('email')} />
          </FormField>
          <FormField label="Password" htmlFor="login-password" error={errors.password}>
            <TextInput id="login-password" type="password" autoComplete="current-password" invalid={!!errors.password} {...register('password')} />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 rounded accent-brand-700" {...register('rememberMe')} />
            Remember me on this device
          </label>
          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            {!isSubmitting && <LogIn className="size-4" aria-hidden="true" />}
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </Button>
        </form>

        <div className="mt-6 rounded-md border border-dashed border-slate-300 p-3 text-sm dark:border-slate-700">
          <p className="flex items-center gap-2 font-medium"><Info className="size-4 text-brand-700" aria-hidden="true" /> Demo account</p>
          <p className="mt-1 text-slate-500">
            {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
          </p>
          <button type="button" onClick={fillDemoAccount} className="mt-2 text-sm font-medium text-brand-700 hover:underline dark:text-brand-500">
            Fill in demo credentials
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          New to SpyCoders?{' '}
          <Link to="/register" state={location.state} className="font-medium text-brand-700 hover:underline dark:text-brand-500">
            Create an account
          </Link>
        </p>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">
        Demo authentication: accounts are stored only in this browser. Do not use a real password.
      </p>
    </div>
  );
}
