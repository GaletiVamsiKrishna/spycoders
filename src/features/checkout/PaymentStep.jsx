import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { ArrowLeft, ArrowRight, Banknote, CreditCard, ShieldAlert, Smartphone } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FormField, TextInput } from '@/components/forms/FormField';
import { paymentSchema } from './checkoutSchemas';

const METHODS = [
  { value: 'card', label: 'Credit / Debit card', icon: CreditCard },
  { value: 'upi', label: 'UPI', icon: Smartphone },
  { value: 'cod', label: 'Cash on delivery', icon: Banknote },
];

/**
 * Step 2 — payment (React Hook Form + Yup with conditional `when` rules).
 * DEMO ONLY: no payment is processed and the full card number is never stored —
 * we keep only the last 4 digits.
 */
export function PaymentStep({ defaultMethod = 'card', onSubmit, onBack }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(paymentSchema),
    defaultValues: { method: defaultMethod, cardName: '', cardNumber: '', expiry: '', cvv: '', upiId: '' },
  });
  const method = useWatch({ control, name: 'method' });

  function submit(values) {
    onSubmit({
      method: values.method,
      cardName: values.method === 'card' ? values.cardName : undefined,
      cardLast4: values.method === 'card' ? values.cardNumber.replace(/\s/g, '').slice(-4) : undefined,
      upiId: values.method === 'upi' ? values.upiId : undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Payment method</h2>
      <p className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Demo checkout — no real payment is taken. Use test values such as 4242 4242 4242 4242.
      </p>

      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="sr-only">Choose a payment method</legend>
        {METHODS.map(({ value, label, icon: Icon }) => (
          <label key={value} className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-300 p-3 has-checked:border-brand-600 has-checked:bg-brand-50 dark:border-slate-600 dark:has-checked:bg-slate-800">
            <input type="radio" value={value} className="accent-brand-700" {...register('method')} />
            <Icon className="size-5 text-slate-500" aria-hidden="true" />
            <span className="text-sm font-medium">{label}</span>
          </label>
        ))}
      </fieldset>

      {/* Conditional rendering driven by the watched `method` field */}
      {method === 'card' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Name on card" htmlFor="card-name" error={errors.cardName} required className="sm:col-span-2">
            <TextInput id="card-name" autoComplete="cc-name" invalid={!!errors.cardName} {...register('cardName')} />
          </FormField>
          <FormField label="Card number" htmlFor="card-number" error={errors.cardNumber} required className="sm:col-span-2">
            <TextInput id="card-number" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" invalid={!!errors.cardNumber} {...register('cardNumber')} />
          </FormField>
          <FormField label="Expiry (MM/YY)" htmlFor="card-expiry" error={errors.expiry} required>
            <TextInput id="card-expiry" autoComplete="cc-exp" placeholder="08/29" invalid={!!errors.expiry} {...register('expiry')} />
          </FormField>
          <FormField label="CVV" htmlFor="card-cvv" error={errors.cvv} required>
            <TextInput id="card-cvv" type="password" inputMode="numeric" autoComplete="cc-csc" invalid={!!errors.cvv} {...register('cvv')} />
          </FormField>
        </div>
      )}

      {method === 'upi' && (
        <FormField label="UPI ID" htmlFor="upi-id" error={errors.upiId} required>
          <TextInput id="upi-id" placeholder="yourname@okbank" invalid={!!errors.upiId} {...register('upiId')} />
        </FormField>
      )}

      {method === 'cod' && <p className="text-sm text-slate-600 dark:text-slate-400">Pay in cash when your order arrives.</p>}

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </Button>
        <Button type="submit" size="lg">
          Review order <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
