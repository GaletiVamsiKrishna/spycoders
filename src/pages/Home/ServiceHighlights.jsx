import { Headset, PackageOpen, ShieldCheck, Truck } from 'lucide-react';

const SERVICES = [
  { icon: Truck, title: 'Free Shipping', text: 'On orders over $50' },
  { icon: ShieldCheck, title: 'Secure Payments', text: '100% protected' },
  { icon: PackageOpen, title: 'Easy Returns', text: '30-day return policy' },
  { icon: Headset, title: '24/7 Support', text: 'Always here to help' },
];

export function ServiceHighlights() {
  return (
    <section aria-label="Our services" className="grid grid-cols-2 divide-slate-200 rounded-lg border border-slate-200 bg-white md:grid-cols-4 md:divide-x dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
      {SERVICES.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex items-center gap-3 px-4 py-4 sm:px-6">
          <Icon className="size-7 shrink-0 text-brand-700 dark:text-brand-500" strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">{title}</p>
            <p className="text-xs text-slate-500">{text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
