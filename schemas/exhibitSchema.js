import { z } from 'zod';

// Schema-based validation using Zod (INT252 Unit IV & INT257 Unit III)

export const visitorNoteSchema = z.object({
  visitorName: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(50, 'Name must be 50 characters or less.'),
  rating: z.coerce
    .number()
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.'),
  comment: z
    .string()
    .trim()
    .min(5, 'Please share a note of at least 5 characters.')
    .max(300, 'Comment must be 300 characters or less.'),
});

export const exhibitSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^EX-\d{3}$/i, 'Exhibit code must follow EX-106 format.'),
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters.'),
  era: z
    .string()
    .trim()
    .min(3, 'Era is required.'),
  year: z
    .string()
    .trim()
    .min(2, 'Year or period is required.'),
  origin: z
    .string()
    .trim()
    .min(2, 'Origin is required.'),
  galleryRoom: z
    .string()
    .trim()
    .min(2, 'Gallery room is required.'),
  summary: z
    .string()
    .trim()
    .min(15, 'Summary must be at least 15 characters.'),
  historicalContext: z
    .string()
    .trim()
    .min(25, 'Historical explanation must be at least 25 characters.'),
  modelType: z.enum(['stele', 'pillar', 'astrolabe', 'amphora', 'pyramid']),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid curator email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});
