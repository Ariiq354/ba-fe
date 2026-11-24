import { z } from "zod";

export const MAX_INT32 = 2_147_483_647;

interface PositiveIntOptions {
  min?: number;
  minMessage?: string;
  max?: number;
  maxMessage?: string;
}

export function positiveIntSchema(
  requiredMessage: string,
  {
    min = 1,
    minMessage = "Nilai minimal 1",
    max = MAX_INT32,
    maxMessage = "Nilai maksimal 2.147.483.647",
  }: PositiveIntOptions = {},
) {
  return z
    .number()
    .optional()
    .pipe(
      z
        .number(requiredMessage)
        .int("Harus berupa bilangan bulat")
        .min(min, minMessage)
        .max(max, maxMessage),
    );
}

export const rejectReasonSchema = z.object({
  alasanPenolakan: z.string().trim().min(1, "Alasan penolakan wajib diisi"),
});

export type RejectReasonSchema = z.output<typeof rejectReasonSchema>;
