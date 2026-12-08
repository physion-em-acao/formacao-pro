import "server-only";

import { getServerEnv } from "@/lib/env/server";

const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API_BASE = "https://api.eduzz.com";

export interface EduzzAccessToken {
  access_token: string;
  token_type: string;
  scope?: string;
}

export interface EduzzMoney {
  currency?: string;
  value?: number;
}

export interface EduzzBuyerAddress {
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}

export interface EduzzBuyer {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  phone2?: string | null;
  phone3?: string | null;
  document?: string;
  address?: EduzzBuyerAddress | null;
}

export interface EduzzSaleListItem {
  id: string;
  contractId?: string | null;
  status: string;
  paidAt?: string | null;
  /** Data de crédito Eduzz (quando disponível no detalhe). */
  creditDate?: string | null;
  dueDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
  currency?: string;
  total?: EduzzMoney | null;
  grossGain?: EduzzMoney | null;
  netGain?: EduzzMoney | null;
  product?: { id?: string; name?: string; sku?: string | null };
  buyer?: EduzzBuyer;
  affiliate?: {
    id?: string | number | null;
    name?: string | null;
    email?: string | null;
  } | null;
  utm?: {
    source?: string | null;
    medium?: string | null;
    campaign?: string | null;
    content?: string | null;
    term?: string | null;
  } | null;
  tracker?: string | null;
  tracker2?: string | null;
  tracker3?: string | null;
}

export interface EduzzSalesListResponse {
  pages?: number;
  page?: number;
  itemsPerPage?: number;
  totalItems?: number;
  items: EduzzSaleListItem[];
}

export interface EduzzSubscriptionListItem {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  status: string;
  firstInvoiceId?: string | null;
  products?: Array<{ id?: string; title?: string }>;
  client?: {
    name?: string;
    email?: string;
    phone?: {
      countryCode?: string;
      areaCode?: string;
      number?: string;
    };
  };
}

export interface EduzzSubscriptionsListResponse {
  pages?: number;
  page?: number;
  itemsPerPage?: number;
  totalItems?: number;
  items: EduzzSubscriptionListItem[];
}

export interface EduzzCustomerDetails {
  id?: string;
  name?: string;
  email?: string;
  phone?: {
    countryCode?: string | null;
    areaCode?: string | null;
    number?: string | null;
  } | null;
  address?: {
    street?: string | null;
    number?: string | null;
    supplement?: string | null;
    cep?: string | null;
    state?: string | null;
    country?: string | null;
    city?: string | null;
    neighborhood?: string | null;
  } | null;
}

async function getEduzzOAuthToken(): Promise<string> {
  const env = getServerEnv();

  if (!env.EDUZZ_CLIENT_ID || !env.EDUZZ_CLIENT_SECRET) {
    throw new Error(
      "Configure EDUZZ_CLIENT_ID/EDUZZ_CLIENT_SECRET ou EDUZZ_API_KEY.",
    );
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: env.EDUZZ_CLIENT_ID,
      client_secret: env.EDUZZ_CLIENT_SECRET,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Falha OAuth Eduzz (${response.status}): ${body}`);
  }

  const json = (await response.json()) as EduzzAccessToken;
  if (!json.access_token) {
    throw new Error("Resposta OAuth Eduzz sem access_token.");
  }

  return json.access_token;
}

/**
 * Token server-to-server (client_credentials) ou token pessoal (EDUZZ_API_KEY).
 * Prefere OAuth fresco quando há client credentials (API_KEY pessoal expira).
 * @see https://developers.eduzz.com/docs/api/app-token
 */
export async function getEduzzAccessToken(): Promise<string> {
  const env = getServerEnv();

  if (env.EDUZZ_CLIENT_ID && env.EDUZZ_CLIENT_SECRET) {
    return getEduzzOAuthToken();
  }

  if (env.EDUZZ_API_KEY) {
    return env.EDUZZ_API_KEY;
  }

  throw new Error(
    "Configure EDUZZ_CLIENT_ID/EDUZZ_CLIENT_SECRET ou EDUZZ_API_KEY.",
  );
}

async function fetchEduzzSalesPage(params: {
  startDate: string;
  endDate: string;
  page?: number;
  status?: string;
  accessToken: string;
}): Promise<Response> {
  const url = new URL(`${API_BASE}/myeduzz/v1/sales`);
  url.searchParams.set("startDate", params.startDate);
  url.searchParams.set("endDate", params.endDate);
  if (params.page) url.searchParams.set("page", String(params.page));
  if (params.status) url.searchParams.set("status", params.status);

  return fetch(url, {
    method: "GET",
    headers: {
      accept: "application/json",
      authorization: `bearer ${params.accessToken}`,
    },
    cache: "no-store",
  });
}

/** GET /myeduzz/v1/sales — escopo myeduzz_sales_read */
export async function listEduzzSales(params: {
  startDate: string;
  endDate: string;
  page?: number;
  status?: string;
  accessToken?: string;
}): Promise<EduzzSalesListResponse> {
  const env = getServerEnv();
  let token = params.accessToken ?? (await getEduzzAccessToken());
  let response = await fetchEduzzSalesPage({ ...params, accessToken: token });

  // Se um token explícito/API_KEY expirou, tenta OAuth fresco uma vez.
  if (
    response.status === 401 &&
    !params.accessToken &&
    env.EDUZZ_CLIENT_ID &&
    env.EDUZZ_CLIENT_SECRET
  ) {
    token = await getEduzzOAuthToken();
    response = await fetchEduzzSalesPage({ ...params, accessToken: token });
  }

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Falha ao listar vendas Eduzz (${response.status}): ${body}`);
  }

  return (await response.json()) as EduzzSalesListResponse;
}

/**
 * GET /myeduzz/v1/subscriptions — escopo myeduzz_subscriptions_read
 * filterBy válido observado na API: "update"
 */
export async function listEduzzSubscriptions(params: {
  startDate: string;
  endDate: string;
  page?: number;
  filterBy?: "update";
  accessToken?: string;
}): Promise<EduzzSubscriptionsListResponse> {
  const token = params.accessToken ?? (await getEduzzAccessToken());
  const url = new URL(`${API_BASE}/myeduzz/v1/subscriptions`);
  // A API de assinaturas exige datetime ISO completo.
  const start = params.startDate.includes("T")
    ? params.startDate
    : `${params.startDate}T00:00:00.000Z`;
  const end = params.endDate.includes("T")
    ? params.endDate
    : `${params.endDate}T23:59:59.999Z`;
  url.searchParams.set("startDate", start);
  url.searchParams.set("endDate", end);
  url.searchParams.set("filterBy", params.filterBy ?? "update");
  if (params.page) url.searchParams.set("page", String(params.page));

  const response = await fetch(url, {
    method: "GET",
    headers: {
      accept: "application/json",
      authorization: `bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Falha ao listar assinaturas Eduzz (${response.status}): ${body}`,
    );
  }

  return (await response.json()) as EduzzSubscriptionsListResponse;
}

/** GET /myeduzz/v1/sales/:id — inclui endereço completo do comprador. */
export async function getEduzzSale(
  saleId: string,
  accessToken?: string,
): Promise<EduzzSaleListItem> {
  const token = accessToken ?? (await getEduzzAccessToken());
  const response = await fetch(`${API_BASE}/myeduzz/v1/sales/${saleId}`, {
    method: "GET",
    headers: {
      accept: "application/json",
      authorization: `bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Falha ao obter venda Eduzz ${saleId} (${response.status}): ${body}`,
    );
  }

  return (await response.json()) as EduzzSaleListItem;
}

/**
 * GET /myeduzz/v1/customers/:email — escopo myeduzz_customers_read
 * Fallback de endereço quando não há detalhe de venda.
 */
export async function getEduzzCustomer(
  email: string,
  accessToken?: string,
): Promise<EduzzCustomerDetails | null> {
  const token = accessToken ?? (await getEduzzAccessToken());
  const response = await fetch(
    `${API_BASE}/myeduzz/v1/customers/${encodeURIComponent(email)}`,
    {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: `bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Falha ao obter cliente Eduzz ${email} (${response.status}): ${body}`,
    );
  }

  return (await response.json()) as EduzzCustomerDetails;
}
