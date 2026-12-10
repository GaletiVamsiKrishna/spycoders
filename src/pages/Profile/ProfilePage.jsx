import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { LogOut, Moon, Save, Sun } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormField, TextArea, TextInput } from '@/components/forms/FormField';
import { useAuth } from '@/features/auth/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { CURRENCIES } from '@/utils/formatCurrency';

/**
 * [Topic 9]  React Hook Form WITHOUT a schema: validation rules are passed straight to
 *            register('field', { required, minLength, pattern }).
 * [Topic 18] Preferences are UPDATED through functions exposed by PreferencesContext;
 *            every component using usePreferences()/useCurrency() re-renders with the new value.
 */
export default function ProfilePage() {
  useDocumentTitle('My profile');
  const { user, updateProfile, logout } = useAuth();
  const { theme, toggleTheme, currency, setCurrency } = usePreferences();
  const toast = useToast();
  const navigate = useNavigate();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: { name: user.name, phone: user.phone ?? '', address: user.address ?? '' },
  });

  async function onSubmit(values) {
    try {
      const updated = await updateProfile(values);
      reset({ name: updated.name, phone: updated.phone, address: updated.address }); // new "clean" baseline
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Could not save your profile', error.message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">My profile</h1>
        <p className="mt-1 text-sm text-slate-500">{user.email}</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="profile-name" error={errors.name} required>
            <TextInput
              id="profile-name"
              invalid={!!errors.name}
              {...register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'Name is too short' },
              })}
            />
          </FormField>
          <FormField label="Phone" htmlFor="profile-phone" error={errors.phone}>
            <TextInput
              id="profile-phone"
              type="tel"
              invalid={!!errors.phone}
              {...register('phone', {
                pattern: { value: /^\+?[0-9\s-]{10,15}$/, message: 'Enter 10–15 digits' },
              })}
            />
          </FormField>
          <FormField label="Default address" htmlFor="profile-address" error={errors.address} className="sm:col-span-2">
            <TextArea
              id="profile-address"
              rows={3}
              invalid={!!errors.address}
              {...register('address', { maxLength: { value: 200, message: 'Keep it under 200 characters' } })}
            />
          </FormField>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => reset()} disabled={!isDirty || isSubmitting}>
              Discard changes
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              {!isSubmitting && <Save className="size-4" aria-hidden="true" />} Save changes
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold text-slate-900 dark:text-white">Preferences</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-sm font-medium">Theme</p>
            <Button variant="outline" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
              {theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
            </Button>
          </div>
          <div>
            <label htmlFor="pref-currency" className="mb-1 block text-sm font-medium">
              Display currency
            </label>
            <select
              id="pref-currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-slate-900"
            >
              {Object.entries(CURRENCIES).map(([code, { label }]) => (
                <option key={code} value={code}>
                  {code} — {label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">Changes every price on the site instantly (Context API).</p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">Sign out</h2>
          <p className="text-sm text-slate-500">Your cart and wishlist stay on this device.</p>
        </div>
        <Button variant="outline" className="text-red-600" onClick={() => setIsLogoutOpen(true)}>
          <LogOut className="size-4" aria-hidden="true" /> Log out
        </Button>
      </section>

      <ConfirmDialog
        open={isLogoutOpen}
        title="Log out of SpyCoders?"
        message="You'll need to log in again to check out or see your orders."
        confirmLabel="Log out"
        onCancel={() => setIsLogoutOpen(false)}
        onConfirm={() => {
          setIsLogoutOpen(false);
          logout();
          toast.info('You have been logged out');
          navigate('/');
        }}
      />
    </div>
  );
}
