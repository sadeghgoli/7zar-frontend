import { createProxyRoute } from "@/lib/api/proxyRoute";

const { GET } = createProxyRoute("/site-config");
export { GET };
