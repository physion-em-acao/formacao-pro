import { Suspense } from "react";

import { AuthCallbackBridge } from "@/components/auth/auth-callback-bridge";
import { AUTH_PASSWORD_PATH } from "@/lib/auth/schemas";

type BridgeSearchParams = {
  next?: string;
};

export default function AuthCallbackBridgePage({
  searchParams,
}: {
  searchParams: Promise<BridgeSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center px-4 text-sm text-muted-foreground">
          Validando acesso…
        </div>
      }
    >
      <AuthCallbackBridgeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthCallbackBridgeContent({
  searchParams,
}: {
  searchParams: Promise<BridgeSearchParams>;
}) {
  const params = await searchParams;
  const next =
    typeof params.next === "string" ? params.next : AUTH_PASSWORD_PATH;

  return <AuthCallbackBridge next={next} />;
}
