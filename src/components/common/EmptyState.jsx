/** [Topic 5] Friendly UI shown when a list has nothing to display. */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
      {Icon && (
        <div className="mb-4 rounded-full bg-brand-50 p-4 text-brand-700 dark:bg-brand-800/30 dark:text-brand-200">
          <Icon className="size-8" aria-hidden="true" />
        </div>
      )}
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      {description && <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
