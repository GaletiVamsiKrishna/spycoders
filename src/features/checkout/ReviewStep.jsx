import { ArrowLeft, Lock, Pencil, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/common/Button';

const PAYMENT_LABELS = { card: 'Card', upi: 'UPI', cod: 'Cash on delivery' };

function ReviewSection({ title, onEdit, children }) {
  return (
    <section className="rounded-md border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-medium text-slate-900 dark:text-white">{title}</h3>
        <button type="button" onClick={onEdit} className="flex items-center gap-1 text-sm text-brand-700 hover:underline dark:text-brand-500">
          <Pencil className="size-3.5" aria-hidden="true" /> Edit
        </button>
      </div>
      <div className="text-sm text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}

/** Step 3 — review everything, then place the order. */
export function ReviewStep({ shipping, payment, status, error, onEditStep, onPlaceOrder }) {
  const isSubmitting = status === 'submitting';

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Review your order</h2>

      <ReviewSection title="Ship to" onEdit={() => onEditStep('shipping')}>
        <p className="font-medium text-slate-800 dark:text-slate-100">{shipping.fullName}</p>
        <p>{shipping.address}</p>
        <p>
          {shipping.city}, {shipping.postalCode}, {shipping.country}
        </p>
        <p>
          {shipping.phone} · {shipping.email}
        </p>
        <p className="mt-1 capitalize">{shipping.deliveryMethod} delivery</p>
        {shipping.deliveryNotes && <p className="mt-1 italic">“{shipping.deliveryNotes}”</p>}
      </ReviewSection>

      <ReviewSection title="Payment" onEdit={() => onEditStep('payment')}>
        <p>
          {PAYMENT_LABELS[payment.method]}
          {payment.method === 'card' && ` ending in ${payment.cardLast4}`}
          {payment.method === 'upi' && ` (${payment.upiId})`}
        </p>
      </ReviewSection>

      {status === 'error' && (
        <p role="alert" className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error} Your details are saved — you can try again.
        </p>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => onEditStep('payment')} disabled={isSubmitting}>
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </Button>
        <Button size="lg" onClick={onPlaceOrder} isLoading={isSubmitting}>
          {!isSubmitting && <Lock className="size-4" aria-hidden="true" />}
          {isSubmitting ? 'Placing order…' : 'Place order'}
        </Button>
      </div>
    </div>
  );
}
