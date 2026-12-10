import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FormField, SelectInput, TextArea, TextInput } from '@/components/forms/FormField';
import { useCurrency } from '@/context/PreferencesContext';
import { EXPRESS_SHIPPING_FEE } from '@/utils/pricing';
import { COUNTRIES, shippingSchema } from './checkoutSchemas';

/**
 * Step 1 — shipping address (React Hook Form + Yup).
 * `defaultValues` comes from the reducer (if the user pressed Back) or the user's profile,
 * so the form is pre-filled but still uncontrolled by React state.
 */
export function ShippingStep({ defaultValues, onSubmit }) {
  const formatPrice = useCurrency();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(shippingSchema), defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Shipping address</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" htmlFor="ship-name" error={errors.fullName} required>
          <TextInput id="ship-name" autoComplete="name" invalid={!!errors.fullName} {...register('fullName')} />
        </FormField>
        <FormField label="Phone" htmlFor="ship-phone" error={errors.phone} required>
          <TextInput id="ship-phone" type="tel" autoComplete="tel" invalid={!!errors.phone} {...register('phone')} />
        </FormField>
        <FormField label="Email" htmlFor="ship-email" error={errors.email} required className="sm:col-span-2">
          <TextInput id="ship-email" type="email" autoComplete="email" invalid={!!errors.email} {...register('email')} />
        </FormField>
        <FormField label="Street address" htmlFor="ship-address" error={errors.address} required className="sm:col-span-2">
          <TextInput id="ship-address" autoComplete="street-address" invalid={!!errors.address} {...register('address')} />
        </FormField>
        <FormField label="City" htmlFor="ship-city" error={errors.city} required>
          <TextInput id="ship-city" autoComplete="address-level2" invalid={!!errors.city} {...register('city')} />
        </FormField>
        <FormField label="Postal code" htmlFor="ship-postal" error={errors.postalCode} required>
          <TextInput id="ship-postal" autoComplete="postal-code" invalid={!!errors.postalCode} {...register('postalCode')} />
        </FormField>
        <FormField label="Country" htmlFor="ship-country" error={errors.country} required className="sm:col-span-2">
          <SelectInput id="ship-country" autoComplete="country-name" invalid={!!errors.country} {...register('country')}>
            <option value="">Select a country…</option>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </SelectInput>
        </FormField>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Delivery method</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-md border border-slate-300 p-3 has-checked:border-brand-600 has-checked:bg-brand-50 dark:border-slate-600 dark:has-checked:bg-slate-800">
            <input type="radio" value="standard" className="mt-1 accent-brand-700" {...register('deliveryMethod')} />
            <span>
              <span className="block text-sm font-medium">Standard delivery</span>
              <span className="text-xs text-slate-500">3–5 business days · Free over $50</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-md border border-slate-300 p-3 has-checked:border-brand-600 has-checked:bg-brand-50 dark:border-slate-600 dark:has-checked:bg-slate-800">
            <input type="radio" value="express" className="mt-1 accent-brand-700" {...register('deliveryMethod')} />
            <span>
              <span className="block text-sm font-medium">Express delivery</span>
              <span className="text-xs text-slate-500">1–2 business days · +{formatPrice(EXPRESS_SHIPPING_FEE)}</span>
            </span>
          </label>
        </div>
      </fieldset>

      <FormField label="Delivery notes (optional)" htmlFor="ship-notes" error={errors.deliveryNotes} hint="E.g. leave with the security guard.">
        <TextArea id="ship-notes" rows={3} invalid={!!errors.deliveryNotes} {...register('deliveryNotes')} />
      </FormField>

      <div className="flex justify-end">
        <Button type="submit" size="lg">
          Continue to payment <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
