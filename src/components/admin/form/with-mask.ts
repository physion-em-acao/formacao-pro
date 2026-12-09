import type { UseFormRegisterReturn } from "react-hook-form";

/** Aplica a máscara antes de repassar o evento ao react-hook-form. */
export function withMask(
  registration: UseFormRegisterReturn,
  mask: (value: string) => string,
) {
  return {
    ...registration,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      event.target.value = mask(event.target.value);
      return registration.onChange(event);
    },
  };
}
