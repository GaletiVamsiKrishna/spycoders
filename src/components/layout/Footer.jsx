import { Link } from 'react-router-dom';
import { Logo } from './Logo';

const FOOTER_COLUMNS = [
  {
    title: 'Shop',
    links: [
      { to: '/shop', label: 'All Products' },
      { to: '/deals', label: 'Deals' },
      { to: '/new-arrivals', label: 'New Arrivals' },
      { to: '/best-sellers', label: 'Best Sellers' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/profile', label: 'My Profile' },
      { to: '/orders', label: 'Order History' },
      { to: '/wishlist', label: 'Wishlist' },
      { to: '/cart', label: 'Cart' },
    ],
  },
  {
    title: 'Help',
    links: [
      { to: '/track-order', label: 'Track Order' },
      { to: '/contact', label: 'Contact Us' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto grid max-w-[104rem] gap-8 px-4 py-10 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Discover. Shop. Enjoy.</p>
          <p className="mt-3 text-xs text-slate-500">
            A React teaching project. Payments and accounts are simulated — nothing is charged.
          </p>
        </div>
        {/* Nested .map(): columns → links. Each level needs its own key. */}
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-slate-600 hover:text-brand-700 dark:text-slate-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800">
        © {new Date().getFullYear()} SpyCoders. Built with React {/* JSX expression */}for learning.
      </div>
    </footer>
  );
}
