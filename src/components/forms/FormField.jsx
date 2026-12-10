import { cn } from '@/utils/cn';

const controlClass =
  'w-full rounded-md border bg-white px-3 text-sm transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-none disabled:bg-slate-100 dark:bg-slate-900 dark:disabled:bg-slate-800';
const stateClass = (invalid) =>
  invalid
    ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-900/40'
    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-100 dark:border-slate-600 dark:focus:ring-brand-800/40';

/**
 * Label + control + field-level error message.
 * [Topic 9] `error` comes from React Hook Form's formState.errors.<field>.
 */
export function FormField({ label, htmlFor, error, hint, required, className, children }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
        {required && <span className="text-red-600" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error.message}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

/*
 * In React 19 `ref` is a normal prop for function components (no forwardRef needed).
 * React Hook Form's register() returns { name, onChange, onBlur, ref } — spreading it onto
 * these inputs hands RHF the real DOM node, so the inputs stay UNCONTROLLED (fast: typing
 * doesn't re-render the whole form).
 */
export function TextInput({ ref, invalid, className, ...props }) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={cn(controlClass, 'h-10', stateClass(invalid), className)}
      {...props}
    />
  );
}

export function SelectInput({ ref, invalid, className, children, ...props }) {
  return (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={cn(controlClass, 'h-10', stateClass(invalid), className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function TextArea({ ref, invalid, className, ...props }) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={cn(controlClass, 'min-h-28 py-2', stateClass(invalid), className)}
      {...props}
    />
  );
}
