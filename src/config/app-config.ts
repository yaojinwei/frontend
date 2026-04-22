// 全局配置
export const APP_CONFIG = {
  // ThingsBoard 服务器地址
  tbBaseUrl: 'http://121.199.54.198:28080',
  
  // API Key（用于设备认证）
  tbApiKey: 'your_api_key_here',
  
  // 默认租户账号（演示用）
  defaultTenantUsername: 'tenant@thingsboard.org',
  defaultTenantPassword: 'tenant',
  
  // 默认客户账号（演示用）
  defaultCustomerUsername: 'customer@thingsboard.org',
  defaultCustomerPassword: 'customer'
};

// Storage Key
export const STORAGE_KEYS = {
  tbJwt: 'yinglong_jwt_token',
  tbRefreshToken: 'yinglong_refresh_token',
  userInfo: 'yinglong_user_info'
};
