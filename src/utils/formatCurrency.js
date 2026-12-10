// Prices in the catalogue are stored in USD. The user's preferred currency
// (PreferencesContext) only changes how they are displayed.
export const CURRENCIES = {
  USD: { label: 'US Dollar', rate: 1, locale: 'en-US' },
  EUR: { label: 'Euro', rate: 0.92, locale: 'de-DE' },
  INR: { label: 'Indian Rupee', rate: 83.2, locale: 'en-IN' },
};

export function formatCurrency(amountInUsd, currency = 'USD') {
  const config = CURRENCIES[currency] ?? CURRENCIES.USD;
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amountInUsd * config.rate);
}
