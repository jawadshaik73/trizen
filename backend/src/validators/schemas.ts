import { z } from 'zod';

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;

export const registerSchema = z.object({
  name: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .max(160, 'Email cannot exceed 160 characters'),
  password: z
    .string({ error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password cannot exceed 72 characters')
    .regex(
      STRONG_PASSWORD_REGEX,
      'Password must include uppercase, lowercase, number, and special character'
    ),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number cannot exceed 30 characters')
    .refine((val) => val === '' || /^[+\d\s()-]{7,25}$/.test(val), {
      message: 'Please enter a valid phone number',
    })
    .optional(),
});

export const loginSchema = z.object({
  email: z.string({ error: 'Email is required' }).trim().email('Valid email is required'),
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(72),
});

export const googleAuthSchema = z.object({
  idToken: z.string({ error: 'Google ID token is required' }).min(10).max(4096),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  businessName: z.string().trim().max(120).optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => val === '' || /^[+\d\s()-]{7,25}$/.test(val), {
      message: 'Please enter a valid phone number',
    })
    .optional(),
  bio: z.string().trim().max(1200).optional(),
  languages: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
  hourlyRate: z.number().min(0).max(5000).nullable().optional(),
  serviceCategories: z.array(z.string().trim().min(1).max(60)).max(10).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(25).optional(),
  experienceYears: z.number().min(0).max(60).optional(),
  workHistory: z
    .array(
      z.object({
        title: z.string().trim().min(2, 'Role title is required').max(100),
        organization: z.string().trim().min(2, 'Organization is required').max(120),
        duration: z.string().trim().min(2, 'Duration is required').max(60),
        summary: z.string().trim().max(400).optional(),
      })
    )
    .max(15)
    .optional(),
  location: z
    .object({
      addressLine: z.string().trim().max(200).optional(),
      city: z.string().trim().max(80).optional(),
      state: z.string().trim().max(80).optional(),
      postalCode: z.string().trim().max(20).optional(),
      country: z.string().trim().max(80).optional(),
      serviceRadiusKm: z.number().min(1).max(200).optional(),
    })
    .optional(),
});

export const listProvidersQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z
    .enum(['all', 'draft', 'submitted', 'under_review', 'approved', 'rejected'])
    .optional()
    .default('all'),
  category: z.string().trim().max(60).optional(),
  city: z.string().trim().max(80).optional(),
  minExperience: z.coerce.number().min(0).max(60).optional(),
  sortBy: z
    .enum(['newest', 'oldest', 'experience_desc', 'name_asc'])
    .optional()
    .default('newest'),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export const reviewApplicationSchema = z
  .object({
    status: z.enum(['under_review', 'approved', 'rejected']),
    remarks: z.string().trim().max(1000).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.status === 'rejected' && (!val.remarks || val.remarks.trim().length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['remarks'],
        message: 'Rejection remarks (at least 5 characters) are required when rejecting an application',
      });
    }
  });
