import "server-only";

/** PostgREST devolve no máximo 1000 linhas por requisição (padrão do Supabase). */
const PAGE_SIZE = 1000;

type RangeQuery<T> = PromiseLike<{
  data: T[] | null;
  error: { message: string } | null;
}>;

/** Busca todas as páginas de uma consulta; `build` recebe o intervalo [from, to]. */
export async function fetchAllRows<T>(
  build: (from: number, to: number) => RangeQuery<T>,
): Promise<T[]> {
  const rows: T[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await build(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}
