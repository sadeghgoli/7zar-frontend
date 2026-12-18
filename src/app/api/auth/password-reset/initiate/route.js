import { createProxyRoute } from "@/lib/api/proxyRoute";

const { POST } = createProxyRoute("/auth/password-reset/initiate");
export { POST };
