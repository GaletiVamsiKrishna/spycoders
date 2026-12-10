import { createContext, useCallback, useContext } from 'react';
import { formatCurrency } from '@/utils/formatCurrency';

/**
 * [Topic 18] Context for user PREFERENCES (theme + currency).
 * Why Context and not Redux? These values are read in many places but change rarely,
 * have no complex update logic, and need no middleware or time-travel debugging.
 */
export const PreferencesContext = createContext(null);

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside <PreferencesProvider>.');
  return context;
}

/**
 * Returns a `formatPrice(amountInUsd)` function bound to the user's currency.
 * Any component can format prices without receiving `currency` through props.
 */
export function useCurrency() {
  const { currency } = usePreferences();
  return useCallback((amount) => formatCurrency(amount, currency), [currency]);
}
