import { z } from "zod";

/** `.env` com `CHAVE=` vazio deve se comportar como variável ausente. */
export function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    schema.optional(),
  );
}
