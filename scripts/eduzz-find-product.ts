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

  const detail = await fetch(`${API}/myeduzz/v1/products/${TARGET}`, {
    headers: {
      accept: "application/json",
      authorization: `bearer ${accessToken}`,
    },
  });
  const detailJson = await detail.json();
  console.log(
    JSON.stringify(
      {
        requestedId: TARGET,
        detailStatus: detail.status,
        detail: detail.ok
          ? {
              id: (detailJson as { id?: string }).id,
              name: (detailJson as { name?: string }).name,
              status: (detailJson as { status?: string }).status,
            }
          : detailJson,
      },
      null,
      2,
    ),
  );

  const matches: Array<{ id: string; name: string; status?: string }> = [];
  let page = 1;
  let pages = 1;
  while (page <= pages && page <= 50) {
    const url = new URL(`${API}/myeduzz/v1/products`);
    url.searchParams.set("page", String(page));
    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        authorization: `bearer ${accessToken}`,
      },
    });
    const json = (await response.json()) as {
      pages?: number;
      items?: Array<{ id?: string | number; name?: string; status?: string }>;
    };
    if (!response.ok) throw new Error(JSON.stringify(json));
    pages = json.pages ?? 1;
    for (const item of json.items ?? []) {
      const name = String(item.name ?? "");
      const id = String(item.id ?? "");
      if (
        id === TARGET ||
        name.toLowerCase().includes("formação pro") ||
        name.toLowerCase().includes("formacao pro")
      ) {
        matches.push({ id, name, status: item.status });
      }
    }
    page += 1;
  }

  console.log(JSON.stringify({ matches }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
