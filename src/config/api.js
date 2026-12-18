import { getBackendUrl } from "@/lib/api/backend";

const API_CONFIG = {
  baseUrl: getBackendUrl(),
  timeout: 30000,
};

export default API_CONFIG;
