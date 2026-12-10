import * as yup from 'yup';

/**
 * [Topic 9] Yup schemas for the checkout (the Register page uses Zod — compare both!).
 * yupResolver plugs these into React Hook Form.
 */
export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia'];

export const shippingSchema = yup.object({
  fullName: yup.string().trim().required('Full name is required').min(2, 'Name is too short'),
  email: yup.string().trim().required('Email is required').email('Enter a valid email address'),
  phone: yup
    .string()
    .trim()
    .required('Phone number is required')
    .matches(/^\+?[0-9\s-]{10,15}$/, 'Enter a valid phone number (10–15 digits)'),
  address: yup.string().trim().required('Street address is required').min(5, 'Address looks too short'),
  city: yup.string().trim().required('City is required'),
  postalCode: yup
    .string()
    .trim()
    .required('Postal code is required')
    .matches(/^[A-Za-z0-9\s-]{4,10}$/, 'Enter a valid postal code'),
  country: yup.string().required('Choose a country').oneOf(COUNTRIES, 'Choose a country'),
  deliveryMethod: yup.string().oneOf(['standard', 'express']).required(),
  deliveryNotes: yup.string().max(200, 'Keep delivery notes under 200 characters'),
});

function isFutureExpiry(value) {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value ?? '');
  if (!match) return false;
  const [, month, year] = match;
  const endOfMonth = new Date(2000 + Number(year), Number(month), 1); // first day of NEXT month
  return endOfMonth > new Date();
}

// `when` = conditional validation: card fields are required only when paying by card.
export const paymentSchema = yup.object({
  method: yup.string().oneOf(['card', 'upi', 'cod'], 'Choose a payment method').required(),
  cardName: yup.string().when('method', {
    is: 'card',
    then: (schema) => schema.trim().required('Name on card is required'),
  }),
  cardNumber: yup.string().when('method', {
    is: 'card',
    then: (schema) =>
      schema.required('Card number is required').matches(/^(\d{4}\s?){3}\d{4}$/, 'Enter a 16-digit card number'),
  }),
  expiry: yup.string().when('method', {
    is: 'card',
    then: (schema) =>
      schema.required('Expiry date is required').test('future', 'Use MM/YY with a date in the future', isFutureExpiry),
  }),
  cvv: yup.string().when('method', {
    is: 'card',
    then: (schema) => schema.required('CVV is required').matches(/^\d{3,4}$/, 'CVV is 3 or 4 digits'),
  }),
  upiId: yup.string().when('method', {
    is: 'upi',
    then: (schema) =>
      schema.trim().required('UPI ID is required').matches(/^[\w.-]{2,}@[a-zA-Z]{2,}$/, 'Enter a valid UPI ID, e.g. name@bank'),
  }),
});
