import { Link } from 'react-router-dom';

export function SectionHeader({ title, viewAllTo, id }) {
  return (
    <div className="mb-3 flex items-end justify-between">
      <h2 id={id} className="text-lg font-semibold text-slate-900 dark:text-white">
        {title}
      </h2>
      {viewAllTo && (
        <Link to={viewAllTo} className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-500">
          View All
        </Link>
      )}
    </div>
  );
}
