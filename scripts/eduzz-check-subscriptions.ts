const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API = "https://api.eduzz.com";
const TARGET = process.argv[2] ?? "3104778";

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
  let page = 1;
  let pages = 1;
  let total = 0;
  let matched = 0;
  const sample: Array<Record<string, unknown>> = [];

  while (page <= pages) {
    const url = new URL(`${API}/myeduzz/v1/subscriptions`);
    url.searchParams.set("startDate", "2020-01-01");
    url.searchParams.set("endDate", "2026-03-02");
    url.searchParams.set("filterBy", "createdAt");
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        authorization: `bearer ${accessToken}`,
      },
    });
    const json = (await response.json()) as {
      pages?: number;
      items?: Array<Record<string, unknown>>;
      message?: string;
    };
    if (!response.ok) throw new Error(JSON.stringify(json));

    pages = json.pages ?? 1;
    for (const item of json.items ?? []) {
      total += 1;
      const raw = JSON.stringify(item);
      if (raw.includes(TARGET)) {
        matched += 1;
        if (sample.length < 3) {
          sample.push({
            id: item.id,
            status: item.status,
            productHint: raw.includes(TARGET) ? TARGET : null,
          });
        }
      }
    }
    page += 1;
  }

  console.log(JSON.stringify({ totalSubscriptions: total, matchedProduct: matched, sample }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
