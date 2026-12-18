import { z } from 'zod'

export const enquirySchema = z.object({
  customer_name: z.string().trim().min(2, 'Enter your full name.').max(120),
  company_name: z.string().trim().max(160).optional().or(z.literal('')),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  phone: z.string().trim().min(5, 'Enter a telephone number.').max(40),
  product_id: z.string().uuid().optional().or(z.literal('')),
  quantity: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please include a little more detail.').max(5000),
})

export type EnquiryInput = z.infer<typeof enquirySchema>
