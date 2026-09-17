import { z } from "zod";

const assetUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/images/") ||
      value.startsWith("/api/files/"),
    "Unsupported asset URL",
  );

export const roomFormSchema = z.object({
  number: z.string().trim().min(1).max(16),
  floor: z.coerce.number().int().min(1).max(50),
  monthlyRentBaht: z.coerce.number().int().positive(),
  coverImageUrl: assetUrlSchema.optional(),
});

export const tenantFormSchema = z.object({
  title: z.enum(["นาย", "นาง", "น.ส."]),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  gender: z.enum(["MALE", "FEMALE", "UNSPECIFIED"]),
  phone: z.string().trim().optional(),
});

export const leaseFormSchema = z.object({
  roomId: z.string().min(1),
  tenantId: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  rentBaht: z.coerce.number().int().positive(),
  depositBaht: z.coerce.number().int().nonnegative(),
});

export const paymentFormSchema = z.object({
  leaseId: z.string().min(1),
  amountBaht: z.coerce.number().int().positive(),
  period: z.string().regex(/^\d{4}-\d{2}$/),
  status: z.enum(["PAID", "PENDING", "OVERDUE"]),
});

export const expenseFormSchema = z.object({
  category: z.string().trim().min(1).max(80),
  amountBaht: z.coerce.number().int().positive(),
  spentAt: z.string().min(1),
  note: z.string().trim().optional(),
});

export const maintenanceFormSchema = z.object({
  roomId: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "CANCELLED"]).optional(),
});

export const messageFormSchema = z.object({
  body: z.string().trim().min(1).max(1000),
});

export const profileFormSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  avatarUrl: assetUrlSchema.optional(),
});

export const passwordFormSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72),
});

export const dormNameFormSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export const createDormFormSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export const addMemberFormSchema = z.object({
  email: z.string().trim().email(),
  role: z.enum(["OWNER", "MANAGER", "STAFF"]),
});

export const invitationFormSchema = addMemberFormSchema;

export const acceptInvitationFormSchema = z.object({
  token: z.string().min(32).max(256),
  displayName: z.string().trim().min(1).max(80).optional(),
  password: z.string().min(8).max(72).optional(),
});

export const memberRoleFormSchema = z.object({
  userId: z.string().trim().min(1).max(191),
  role: z.enum(["OWNER", "MANAGER", "STAFF"]),
});

export const planFormSchema = z.object({
  dormitoryId: z.string().trim().min(1).max(191),
  plan: z.enum(["FREE", "PREMIUM"]),
});

export const entityIdSchema = z.string().trim().min(1).max(191);

export const dormSwitchSchema = z.object({
  dormitoryId: entityIdSchema,
});

export const roomFiltersSchema = z.object({
  q: z.string().trim().max(50).optional().catch(undefined),
  status: z.enum(["OCCUPIED", "VACANT"]).optional().catch(undefined),
});

export const tenantFiltersSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  gender: z.enum(["MALE", "FEMALE", "UNSPECIFIED"]).optional().catch(undefined),
});

export const leaseFiltersSchema = z.object({
  status: z.enum(["ACTIVE", "ENDED", "CANCELLED"]).optional().catch(undefined),
  expiring: z.literal("1").optional().catch(undefined),
});

export const maintenanceFiltersSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "CANCELLED"]).optional().catch(undefined),
});

export const reportQuerySchema = z.object({
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional().catch(undefined),
});

export const optionalEntityQuerySchema = z.object({
  id: entityIdSchema.optional().catch(undefined),
});

export const auditQuerySchema = z.object({
  action: z.string().trim().max(80).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10000).catch(1),
});

export const portalLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72),
});

export const portalTokenRequestSchema = z.object({
  tenantId: entityIdSchema,
  email: z.string().trim().email(),
  type: z.enum(["INVITE", "RESET"]),
});

export const portalPasswordSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{32,256}$/),
  password: z.string().min(8).max(72),
});

export const portalMaintenanceSchema = z.object({
  title: z.string().trim().min(1).max(120),
});

export const chatMessageSchema = z.object({
  body: z.string().trim().min(1).max(2000),
});
