import { APP_CONFIG, STORAGE_KEYS } from "@/config/app-config";

interface UniRequestResult<T> {
  statusCode: number;
  data: T;
  header: Record<string, string>;
}

const getAuthHeader = (mode: "jwt" | "apiKey") => {
  if (mode === "apiKey") {
    return `ApiKey ${APP_CONFIG.tbApiKey}`;
  }
  const token = uni.getStorageSync(STORAGE_KEYS.tbJwt);
  return token ? `Bearer ${token}` : "";
};

export const httpRequest = async <T>(options: {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: string | ArrayBuffer | Record<string, unknown>;
  headers?: Record<string, string>;
  authMode?: "jwt" | "apiKey";
}): Promise<T> => {
  const { url, method = "GET", data, headers = {}, authMode = "jwt" } = options;

  const authHeader = getAuthHeader(authMode);
  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers
  };

  if (authHeader) {
    requestHeaders["X-Authorization"] = authHeader;
  }

  return new Promise<T>((resolve, reject) => {
    uni.request({
      url: `${APP_CONFIG.tbBaseUrl}${url}`,
      method,
      data,
      header: requestHeaders,
      success(res) {
        const response = res as unknown as UniRequestResult<T>;
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve(response.data);
        } else {
          const msg =
            (response.data as Record<string, string>)?.message ||
            "请求失败，请稍后重试";
          reject(new Error(msg));
        }
      },
      fail(err) {
        reject(new Error((err as { errMsg?: string }).errMsg || "网络请求失败"));
      }
    });
  });
};
