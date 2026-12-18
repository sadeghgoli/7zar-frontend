import { createProxyRoute } from "@/lib/api/proxyRoute";

const { POST } = createProxyRoute("/auth/register");
export { POST };
