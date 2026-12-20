import { createProxyRoute } from "@/lib/api/proxyRoute";

const { POST } = createProxyRoute("/auth/referral/resolve");
export { POST };
