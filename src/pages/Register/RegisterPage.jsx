import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FormField, TextInput } from '@/components/forms/FormField';
import { useAuth } from '@/features/auth/AuthContext';
import { getPasswordStrength, registerSchema } from '@/features/auth/authSchemas';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/utils/cn';

const STRENGTH_COLORS = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'];

function PasswordStrength({ control }) {
  // useWatch subscribes ONLY this small component to the password field, so typing the
  // password re-renders the meter, not the whole form.
  const password = useWatch({ control, name: 'password' });
  const { score, label } = getPasswordStrength(password);
  if (!password) return null;
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((bar) => (
          <span key={bar} className={cn('h-1 flex-1 rounded-full', bar <= score ? STRENGTH_COLORS[score] : 'bg-slate-200 dark:bg-slate-700')} />
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-500">Password strength: {label}</p>
    </div>
  );
}

/**
 * [Topic 9] Registration form — React Hook Form + Zod (zodResolver).
 * Rules: name length, email format, password strength, matching confirmation, required terms.
 * mode: 'onTouched' → a field is validated after the user leaves it, then on every change.
 */
export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register: registerAccount, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from ?? '/';

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false, newsletter: true },
  });

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  async function onSubmit({ name, email, password }) {
    try {
      await registerAccount({ name, email, password });
      toast.success('Account created', `Welcome to SpyCoders, ${name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      // 409 = email already registered → show it under the email field
      if (error.status === 409) setError('email', { message: error.message });
      else setError('root', { message: error.message });
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">Join SpyCoders to save your wishlist and orders.</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          {errors.root && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {errors.root.message}
            </p>
          )}
          <FormField label="Full name" htmlFor="reg-name" error={errors.name} required>
            <TextInput id="reg-name" autoComplete="name" invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField label="Email" htmlFor="reg-email" error={errors.email} required>
            <TextInput id="reg-email" type="email" autoComplete="email" invalid={!!errors.email} {...register('email')} />
          </FormField>
          <FormField label="Password" htmlFor="reg-password" error={errors.password} required hint="8+ characters with an uppercase letter, a number and a symbol.">
            <TextInput id="reg-password" type="password" autoComplete="new-password" invalid={!!errors.password} {...register('password')} />
          </FormField>
          <PasswordStrength control={control} />
          <FormField label="Confirm password" htmlFor="reg-confirm" error={errors.confirmPassword} required>
            <TextInput id="reg-confirm" type="password" autoComplete="new-password" invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
          </FormField>

          <div>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5 size-4 rounded accent-brand-700" aria-invalid={!!errors.acceptTerms} {...register('acceptTerms')} />
              <span>I agree to the SpyCoders terms of service and privacy policy.</span>
            </label>
            {errors.acceptTerms && <p role="alert" className="mt-1 text-xs text-red-600">{errors.acceptTerms.message}</p>}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 rounded accent-brand-700" {...register('newsletter')} />
            Email me about deals and new arrivals
          </label>

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            {!isSubmitting && <UserPlus className="size-4" aria-hidden="true" />}
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-medium text-brand-700 hover:underline dark:text-brand-500">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
