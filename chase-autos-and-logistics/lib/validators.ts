import { z } from "zod";

const passwordRule = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/\d/, "Password must contain a number");

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name is required").max(120),
    email: z.string().email("Enter a valid email address"),
    phone: z
      .string()
      .min(7, "Enter a valid phone number")
      .max(20)
      .regex(/^[0-9+()\s-]+$/, "Enter a valid phone number"),
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "Reset token is required"),
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().min(7).max(20),
  email: z.string().email(),
  avatar: z.string().url().optional().or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const addressSchema = z.object({
  label: z.string().optional(),
  street: z.string().min(3, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  country: z.string().min(2).default("Nigeria"),
  postalCode: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export const carSchema = z.object({
  name: z.string().min(2, "Car name is required"),
  brand: z.string().min(1, "Brand is required"),
  modelName: z.string().min(1, "Model is required"),
  year: z.coerce.number().min(1900).max(2100),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().min(0),
  discountedPrice: z.coerce.number().min(0).optional().nullable(),
  description: z.string().min(10, "Description is required"),
  condition: z.string().min(1),
  mileage: z.coerce.number().min(0),
  transmission: z.string().min(1),
  fuelType: z.string().min(1),
  engineCapacity: z.string().optional(),
  colour: z.string().optional(),
  images: z.array(z.string().url()).default([]),
  availability: z.enum(["available", "preorder", "out_of_stock"]),
  stockQuantity: z.coerce.number().min(0).default(0),
  preorderEnabled: z.boolean().default(false),
  preorderDepositPercent: z.coerce.number().min(0).max(100).default(30),
  estimatedDelivery: z.string().optional(),
  specs: z.record(z.string(), z.string()).optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export const electronicsSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  brand: z.string().min(1, "Brand is required"),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().min(0),
  discountedPrice: z.coerce.number().min(0).optional().nullable(),
  description: z.string().min(10, "Description is required"),
  images: z.array(z.string().url()).default([]),
  specs: z.record(z.string(), z.string()).optional(),
  warranty: z.string().optional(),
  deliveryInfo: z.string().optional(),
  stockQuantity: z.coerce.number().min(0).default(0),
  availability: z.enum(["available", "preorder", "out_of_stock"]),
  preorderEnabled: z.boolean().default(false),
  preorderDepositPercent: z.coerce.number().min(0).max(100).default(30),
  estimatedDelivery: z.string().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().min(2),
  type: z.enum(["car", "electronics"]),
  description: z.string().optional(),
  image: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const cartItemSchema = z.object({
  productType: z.enum(["car", "electronics"]),
  productId: z.string().min(1),
  quantity: z.coerce.number().min(1).max(20).default(1),
});

export const checkoutSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  street: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2).default("Nigeria"),
  postalCode: z.string().optional(),
  notes: z.string().optional(),
  couponCode: z.string().optional(),
  paymentMethod: z.string().default("paystack"),
});

export const preorderSchema = z.object({
  productType: z.enum(["car", "electronics"]),
  productId: z.string().min(1),
  quantity: z.coerce.number().min(1).max(10).default(1),
  notes: z.string().optional(),
});

export const couponSchema = z.object({
  code: z.string().min(3).transform((v) => v.toUpperCase()),
  type: z.enum(["percentage", "fixed"]),
  value: z.coerce.number().min(0),
  minOrder: z.coerce.number().min(0).default(0),
  maxDiscount: z.coerce.number().min(0).optional().nullable(),
  usageLimit: z.coerce.number().min(0).optional().nullable(),
  appliesTo: z.enum(["all", "car", "electronics"]).default("all"),
  active: z.boolean().default(true),
  expiresAt: z.string().optional().nullable(),
});

export const ticketSchema = z.object({
  subject: z.string().min(4, "Subject is required"),
  category: z.string().default("General"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  message: z.string().min(10, "Please describe your issue"),
  orderId: z.string().optional(),
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const reviewSchema = z.object({
  productType: z.enum(["car", "electronics"]),
  productId: z.string().min(1),
  rating: z.coerce.number().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(5, "Please write a short comment"),
});

export const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(3),
  message: z.string().min(10),
});

export const staffSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  role: z.string().min(2),
  password: passwordRule.optional(),
  permissions: z.array(z.string()).optional(),
  status: z.enum(["active", "suspended"]).default("active"),
});

export const settingsSchema = z.object({
  siteName: z.string().min(2),
  slogan: z.string().min(2),
  logoUrl: z.string().optional(),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(7),
  address: z.string().min(3),
  currency: z.string().default("NGN"),
  deliveryFee: z.coerce.number().min(0).default(0),
  preorderDepositPercent: z.coerce.number().min(0).max(100).default(30),
  freeDeliveryThreshold: z.coerce.number().min(0).default(0),
  socialLinks: z
    .object({
      facebook: z.string().optional(),
      instagram: z.string().optional(),
      twitter: z.string().optional(),
      linkedin: z.string().optional(),
      youtube: z.string().optional(),
    })
    .default({}),
  maintenanceMode: z.boolean().default(false),
});

export const contentSchema = z.object({
  key: z.string().min(2),
  section: z.string().min(2),
  value: z.any(),
});
