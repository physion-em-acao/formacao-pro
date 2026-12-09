import { z } from "zod";

/** Zod com mensagens padrão em pt-BR; importe daqui nos schemas de formulário. */
z.config(z.locales.ptBR());

export { z };
