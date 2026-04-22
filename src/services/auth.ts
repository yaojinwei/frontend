import { STORAGE_KEYS } from "@/config/app-config";
import { httpRequest } from "@/utils/http";
import type { LoginRequest, LoginResponse, TbUser } from "@/types/thingsboard";

export const loginWithPassword = async (
  payload: LoginRequest
): Promise<LoginResponse> => {
  const data = await httpRequest<LoginResponse>({
    url: "/api/auth/login",
    method: "POST",
    data: payload
  });

  uni.setStorageSync(STORAGE_KEYS.tbJwt, data.token);
  uni.setStorageSync(STORAGE_KEYS.tbRefreshToken, data.refreshToken);
  return data;
};

export const fetchCurrentUser = async (): Promise<TbUser> => {
  const user = await httpRequest<TbUser>({
    url: "/api/auth/user"
  });
  uni.setStorageSync(STORAGE_KEYS.userInfo, JSON.stringify(user));
  return user;
};

export const getCurrentUser = (): TbUser | null => {
  const userInfo = uni.getStorageSync(STORAGE_KEYS.userInfo);
  if (userInfo) {
    return JSON.parse(userInfo);
  }
  return null;
};

export const isTenantAdmin = (): boolean => {
  const user = getCurrentUser();
  return user?.authority === 'TENANT_ADMIN';
};

export const isCustomerUser = (): boolean => {
  const user = getCurrentUser();
  return user?.authority === 'CUSTOMER_USER';
};

export const clearAuth = () => {
  uni.removeStorageSync(STORAGE_KEYS.tbJwt);
  uni.removeStorageSync(STORAGE_KEYS.tbRefreshToken);
  uni.removeStorageSync(STORAGE_KEYS.userInfo);
};

export const hasJwtToken = () => {
  const token = uni.getStorageSync(STORAGE_KEYS.tbJwt);
  return Boolean(token);
};
