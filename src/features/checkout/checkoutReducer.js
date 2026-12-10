/**
 * [Topic 17] useReducer for the multi-step checkout.
 *
 * Why not several useState calls? The checkout has many pieces of state that change
 * TOGETHER (step + saved form data + submit status + error + placed order) and a fixed set
 * of allowed transitions. A reducer puts every transition in one pure function, so:
 *   - each event is a named action ("SAVE_SHIPPING", "SUBMIT_FAILURE", …)
 *   - impossible states are easy to prevent (e.g. you can't jump to "review" without payment)
 *   - the logic is testable without rendering anything.
 */
export const CHECKOUT_STEPS = [
  { id: 'shipping', label: 'Shipping' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];

export const initialCheckoutState = {
  step: 'shipping',
  shipping: null, // saved shipping form values
  payment: null, // { method, cardName, cardLast4, upiId } — never the full card number
  status: 'editing', // 'editing' | 'submitting' | 'success' | 'error'
  error: null,
  order: null, // the placed order (after success)
};

export function checkoutReducer(state, action) {
  switch (action.type) {
    case 'SAVE_SHIPPING':
      // Always return a NEW object — never mutate `state`.
      return { ...state, shipping: action.payload, step: 'payment' };

    case 'SAVE_PAYMENT':
      return { ...state, payment: action.payload, step: 'review' };

    case 'GO_TO_STEP': {
      // Only allow going to steps whose previous data exists.
      const target = action.payload;
      if (target === 'payment' && !state.shipping) return state;
      if (target === 'review' && !state.payment) return state;
      return { ...state, step: target, status: 'editing', error: null };
    }

    case 'SUBMIT_START':
      return { ...state, status: 'submitting', error: null };

    case 'SUBMIT_SUCCESS':
      return { ...state, status: 'success', order: action.payload };

    case 'SUBMIT_FAILURE':
      return { ...state, status: 'error', error: action.payload };

    case 'RESET':
      return initialCheckoutState;

    default:
      throw new Error(`Unknown checkout action: ${action.type}`);
  }
}
