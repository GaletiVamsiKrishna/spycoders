import { useRef, useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { sendContactMessage } from '@/services/contactService';

const TOPICS = ['Order help', 'Returns & refunds', 'Product question', 'Feedback', 'Other'];

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none user-invalid:border-red-400 dark:border-slate-600 dark:bg-slate-900';

/**
 * [Topic 10] An UNCONTROLLED form.
 *  - No useState per field: the browser's DOM holds the values.
 *  - `defaultValue` / `defaultChecked` set the INITIAL value only (unlike `value`, React
 *    won't keep overwriting what the user types).
 *  - On submit we read everything at once with `new FormData(formRef.current)`.
 *  - Validation uses built-in HTML attributes (required, minLength, type="email").
 * Good fit: a simple "fill in and send" form where nothing else on the page reacts to typing.
 * [Topic 13 + 15] Real POST with Axios inside try/catch.
 */
export default function ContactPage() {
  useDocumentTitle('Contact us');
  const { user } = useAuth();
  const toast = useToast();
  const formRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending'
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = formRef.current;
    if (!form.checkValidity()) {
      form.reportValidity(); // show the browser's validation messages
      return;
    }
    const values = Object.fromEntries(new FormData(form)); // { name, email, topic, message, copy? }

    setStatus('sending');
    setError(null);
    try {
      const { ticketId } = await sendContactMessage(values);
      toast.success('Message sent', `Ticket ${ticketId}. We'll reply to ${values.email} within 24 hours.`);
      form.reset(); // DOM method: restores every field to its defaultValue
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus('idle');
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Contact us</h1>
        <p className="mt-1 text-sm text-slate-500">Questions about an order or a product? Send us a message.</p>

        <form ref={formRef} onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
          <div>
            <label htmlFor="contact-name" className="mb-1 block text-sm font-medium">Name *</label>
            <input id="contact-name" name="name" required minLength={2} defaultValue={user?.name ?? ''} autoComplete="name" className={`${inputClass} h-10`} />
          </div>
          <div>
            <label htmlFor="contact-email" className="mb-1 block text-sm font-medium">Email *</label>
            <input id="contact-email" name="email" type="email" required defaultValue={user?.email ?? ''} autoComplete="email" className={`${inputClass} h-10`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="contact-topic" className="mb-1 block text-sm font-medium">Topic</label>
            {/* Uncontrolled select: defaultValue, not value */}
            <select id="contact-topic" name="topic" defaultValue="Order help" className={`${inputClass} h-10`}>
              {TOPICS.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="contact-message" className="mb-1 block text-sm font-medium">Message *</label>
            <textarea id="contact-message" name="message" required minLength={10} rows={5} placeholder="How can we help? (at least 10 characters)" className={`${inputClass} py-2`} />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="copy" defaultChecked className="size-4 rounded accent-brand-700" />
            Email me a copy of this message
          </label>
          {error && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">
              {error}
            </p>
          )}
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" isLoading={status === 'sending'}>
              {status !== 'sending' && <Send className="size-4" aria-hidden="true" />} Send message
            </Button>
          </div>
        </form>
      </section>

      <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold text-slate-900 dark:text-white">Other ways to reach us</h2>
        <p className="flex gap-3"><Mail className="size-5 text-brand-700" aria-hidden="true" /> support@spycoders.dev</p>
        <p className="flex gap-3"><Phone className="size-5 text-brand-700" aria-hidden="true" /> +91 40 1234 5678</p>
        <p className="flex gap-3"><Clock className="size-5 text-brand-700" aria-hidden="true" /> 24/7 support</p>
        <p className="flex gap-3"><MapPin className="size-5 text-brand-700" aria-hidden="true" /> Hyderabad, India</p>
      </aside>
    </div>
  );
}
