import { z } from "zod";

const nullableString = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((value) => {
    if (value === null || value === undefined) return null;
    const text = String(value).trim();
    return text.length > 0 ? text : null;
  });

const moneySchema = z
  .object({
    currency: z.string().optional(),
    value: z.number().optional(),
  })
  .passthrough()
  .optional()
  .nullable();

export const eduzzBuyerAddressSchema = z
  .object({
    zipCode: nullableString.optional(),
    street: nullableString.optional(),
    number: nullableString.optional(),
    complement: nullableString.optional(),
    neighborhood: nullableString.optional(),
    city: nullableString.optional(),
    state: nullableString.optional(),
  })
  .passthrough()
  .optional()
  .nullable();

export const eduzzBuyerSchema = z
  .object({
    id: nullableString.optional(),
    name: nullableString.optional(),
    email: nullableString.optional(),
    document: nullableString.optional(),
    phone: nullableString.optional(),
    phone2: nullableString.optional(),
    cellphone: nullableString.optional(),
    address: eduzzBuyerAddressSchema,
  })
  .passthrough();

export const eduzzInvoiceItemSchema = z
  .object({
    productId: nullableString.optional(),
    name: nullableString.optional(),
    isBump: z.boolean().optional(),
    skuReference: nullableString.optional(),
  })
  .passthrough();

export const eduzzInvoiceDataSchema = z
  .object({
    id: nullableString.optional(),
    status: nullableString.optional(),
    buyer: eduzzBuyerSchema.optional(),
    student: eduzzBuyerSchema.optional(),
    items: z.array(eduzzInvoiceItemSchema).optional(),
    transaction: z
      .object({
        id: nullableString.optional(),
        key: nullableString.optional(),
      })
      .passthrough()
      .optional()
      .nullable(),
    contract: z
      .object({
        id: nullableString.optional(),
        isUnlimitedInstallments: z.boolean().optional(),
      })
      .passthrough()
      .optional()
      .nullable(),
    paid: moneySchema,
    price: moneySchema,
  })
  .passthrough();

export const eduzzContractDataSchema = z
  .object({
    producer: z
      .object({
        id: nullableString.optional(),
        name: nullableString.optional(),
        email: nullableString.optional(),
      })
      .passthrough()
      .optional(),
    products: z
      .array(
        z
          .object({
            id: nullableString.optional(),
            name: nullableString.optional(),
          })
          .passthrough(),
      )
      .optional(),
    contract: z
      .object({
        id: nullableString.optional(),
        status: nullableString.optional(),
      })
      .passthrough()
      .optional(),
    customer: z
      .object({
        name: nullableString.optional(),
        email: nullableString.optional(),
        phone: z
          .object({
            countryCode: nullableString.optional(),
            areaCode: nullableString.optional(),
            number: nullableString.optional(),
          })
          .passthrough()
          .optional()
          .nullable(),
      })
      .passthrough()
      .optional(),
    reason: nullableString.optional(),
  })
  .passthrough();

export const nutrorEnrollmentDataSchema = z
  .object({
    learner: z
      .object({
        email: nullableString.optional(),
        name: nullableString.optional(),
      })
      .passthrough()
      .optional(),
    courses: z
      .array(
        z
          .object({
            hash: nullableString.optional(),
            title: nullableString.optional(),
          })
          .passthrough(),
      )
      .optional(),
    course: z
      .object({
        hash: nullableString.optional(),
        title: nullableString.optional(),
        inactiveDays: z.number().optional(),
      })
      .passthrough()
      .optional(),
    content: z
      .object({
        hash: nullableString.optional(),
        title: nullableString.optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

/** Envelope oficial: `{ id, event, data, sentDate }`. */
export const eduzzWebhookEnvelopeSchema = z.object({
  id: z.string().min(1),
  event: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
  sentDate: z.string().optional(),
});

export type EduzzWebhookEnvelope = z.infer<typeof eduzzWebhookEnvelopeSchema>;
