const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API = "https://api.eduzz.com";

async function token(): Promise<string> {
  if (process.env.EDUZZ_API_KEY?.trim()) return process.env.EDUZZ_API_KEY.trim();

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: process.env.EDUZZ_CLIENT_ID,
      client_secret: process.env.EDUZZ_CLIENT_SECRET,
    }),
  });
  const json = (await response.json()) as { access_token?: string };
  if (!response.ok || !json.access_token) {
    throw new Error(`OAuth falhou: ${JSON.stringify(json)}`);
  }
  return json.access_token;
}

async function main() {
  const accessToken = await token();
  const counts = new Map<string, number>();
  let page = 1;
  let pages = 1;
  let total = 0;

  while (page <= pages) {
    const url = new URL(`${API}/myeduzz/v1/sales`);
    url.searchParams.set("startDate", "2020-01-01");
    url.searchParams.set("endDate", "2026-03-02");
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        authorization: `bearer ${accessToken}`,
      },
    });
    const json = (await response.json()) as {
      pages?: number;
      items?: Array<{ product?: { id?: string | number; name?: string } }>;
      message?: string;
    };
    if (!response.ok) throw new Error(JSON.stringify(json));

    pages = json.pages ?? 1;
    for (const item of json.items ?? []) {
      total += 1;
      const id = String(item.product?.id ?? "sem-produto");
      const name = String(item.product?.name ?? "");
      const key = `${id} | ${name}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    page += 1;
  }

  const products = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([product, count]) => ({ product, count }));

  console.log(JSON.stringify({ totalSales: total, products }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
