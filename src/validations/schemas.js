import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z.string().trim().min(8, 'Enter a valid mobile number'),
    password: z
      .string()
      .min(8, 'Minimum 8 characters required')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
      .regex(/[0-9]/, 'Include at least 1 number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Minimum 8 characters required')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
      .regex(/[0-9]/, 'Include at least 1 number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(8, 'Valid phone number is required'),
  destinationName: z.string().optional(),
  travelType: z.string().optional(),
  travellers: z.coerce.number().int().min(1).optional().or(z.literal('')),
  preferredDate: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().trim().min(5, 'Please share a brief message about your trip'),
});

export const bookingCustomerSchema = z.object({
  travelDate: z.string().min(1, 'Please select a travel date'),
  adults: z.coerce.number().int().min(1, 'At least 1 adult required').max(50),
  children: z.coerce.number().int().min(0).max(50),
  infants: z.coerce.number().int().min(0).max(20),
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(8, 'Valid phone number is required'),
  address: z.string().trim().optional(),
  specialRequirements: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(['razorpay', 'offline', 'enquiry']),
});
