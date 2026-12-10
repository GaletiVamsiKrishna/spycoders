import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

/**
 * Header search.
 * [Topic 10] CONTROLLED input: React state is the single source of truth for its value
 *            (value={query} + onChange).
 * [Topic 8]  Form submit: preventDefault() stops the browser's full-page form submission.
 * [Topic 6]  useNavigate() moves to /shop?q=… in code.
 * [Topic 16] useRef + a global "/" keyboard shortcut focuses the input (like GitHub/YouTube).
 */
export function SearchBar({ initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleShortcut(event) {
      const typingInField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName);
      if (event.key === '/' && !typingInField) {
        event.preventDefault();
        inputRef.current?.focus(); // direct DOM access
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []); // empty deps → subscribe once on mount, unsubscribe on unmount

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
    inputRef.current?.blur();
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <label htmlFor="site-search" className="sr-only">
        Search for products
      </label>
      <input
        ref={inputRef}
        id="site-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for products..."
        autoComplete="off"
        className="h-11 w-full rounded-lg border border-slate-200 bg-white pr-20 pl-4 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-800/40"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-11 hidden -translate-y-1/2 rounded border border-slate-200 px-1.5 text-[11px] text-slate-400 md:block dark:border-slate-700">
        /
      </kbd>
      <button
        type="submit"
        className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:text-brand-700"
        aria-label="Search"
      >
        <Search className="size-5" />
      </button>
    </form>
  );
}
