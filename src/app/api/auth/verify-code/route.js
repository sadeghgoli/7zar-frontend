import { createProxyRoute } from "@/lib/api/proxyRoute";

const { POST } = createProxyRoute("/auth/verify-code");
export { POST };
