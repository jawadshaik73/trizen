import { z } from 'zod';

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;

export const loginFormSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(72),
});

export const registerFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().trim().email('Enter a valid email address').max(160),
    phone: z
      .string()
      .trim()
      .refine((v) => v === '' || /^[+\d\s()-]{7,25}$/.test(v), 'Enter a valid phone number'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72)
      .regex(
        STRONG_PASSWORD_REGEX,
        'Include uppercase, lowercase, number, and special character'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required (min 2 chars)').max(100),
  businessName: z.string().trim().max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Valid contact phone is required')
    .regex(/^[+\d\s()-]{7,25}$/, 'Enter a valid phone number'),
  bio: z
    .string()
    .trim()
    .min(20, 'Please write at least 20 characters describing your expertise')
    .max(1200),
  hourlyRate: z.string().trim(),
  experienceYears: z.coerce.number().min(0, 'Cannot be negative').max(60, 'Max 60 years'),
  addressLine: z.string().trim().min(4, 'Street or neighborhood address is required').max(200),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State / region is required').max(80),
  postalCode: z.string().trim().min(3, 'Postal / PIN code is required').max(20),
  country: z.string().trim().min(2, 'Country is required').max(80),
  serviceRadiusKm: z.coerce.number().min(1, 'Minimum 1 km').max(200, 'Maximum 200 km'),
});
