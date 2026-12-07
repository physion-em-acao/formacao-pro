import { AuthCallbackBridge } from "@/components/auth/auth-callback-bridge";
import { AUTH_PASSWORD_PATH } from "@/lib/auth/schemas";

type BridgeSearchParams = {
  next?: string;
};

export default async function AuthCallbackBridgePage({
  searchParams,
}: {
  searchParams: Promise<BridgeSearchParams>;
}) {
  const params = await searchParams;
  const next =
    typeof params.next === "string" ? params.next : AUTH_PASSWORD_PATH;

  return <AuthCallbackBridge next={next} />;
}
