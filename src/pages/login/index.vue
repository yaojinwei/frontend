<template>
  <view class="page">
    <view class="page-glow page-glow-left"></view>
    <view class="page-glow page-glow-right"></view>

    <view class="content">
      <view class="logo-section">
        <view class="logo-wrap">
          <view class="logo-bolt">⚡</view>
        </view>
        <view class="title">智慧用电监控</view>
        <view class="subtitle">设备监测、告警处理、运行状态统一查看</view>
      </view>

      <view class="card">
        <view class="card-header">
          <view class="card-title">账号登录</view>
          <view class="card-desc">请输入 ThingsBoard 租户账号信息</view>
        </view>

        <view class="field">
          <view class="field-label">用户名</view>
          <view class="input-wrap">
            <text class="input-icon">人</text>
            <input v-model="username" class="input" placeholder="请输入用户名" placeholder-class="input-placeholder" />
          </view>
        </view>

        <view class="field">
          <view class="field-label">密码</view>
          <view class="input-wrap">
            <text class="input-icon">锁</text>
            <input v-model="password" class="input" :password="!showPassword" placeholder="请输入密码" placeholder-class="input-placeholder" />
            <text class="eye-icon" @click="showPassword = !showPassword">{{ showPassword ? '👁' : '●' }}</text>
          </view>
        </view>

        <button class="btn" :disabled="loading" @click="handleLogin">
          {{ loading ? "登录中..." : "登 录" }}
        </button>

        <view class="helper-bar">
          <text class="helper-dot"></text>
          <text class="helper-text">默认进入中文界面，登录后自动跳转首页</text>
        </view>

        <view class="hint-box">
          <view class="hint-title">演示账号</view>
          <view class="hint-row">
            <text class="hint-key">租户账号</text>
            <text class="hint-value">{{ APP_CONFIG.defaultTenantUsername }}</text>
          </view>
          <view class="hint-row">
            <text class="hint-key">租户密码</text>
            <text class="hint-value">{{ APP_CONFIG.defaultTenantPassword }}</text>
          </view>
          <view class="hint-row" style="margin-top: 20rpx;">
            <text class="hint-key">客户账号</text>
            <text class="hint-value">{{ APP_CONFIG.defaultCustomerUsername }}</text>
          </view>
          <view class="hint-row">
            <text class="hint-key">客户密码</text>
            <text class="hint-value">{{ APP_CONFIG.defaultCustomerPassword }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { APP_CONFIG } from "../../config/app-config";
import { hasJwtToken, loginWithPassword, fetchCurrentUser } from "../../services/auth";

const username = ref(APP_CONFIG.defaultTenantUsername);
const password = ref(APP_CONFIG.defaultTenantPassword);
const loading = ref(false);
const showPassword = ref(false);

const handleLogin = async () => {
  if (!username.value || !password.value) {
    uni.showToast({ title: "请输入账号和密码", icon: "none" });
    return;
  }
  loading.value = true;
  try {
    await loginWithPassword({
      username: username.value.trim(),
      password: password.value
    });
    
    await fetchCurrentUser();
    
    uni.showToast({ title: "登录成功", icon: "success" });
    setTimeout(() => {
      uni.switchTab({ url: "/pages/dashboard/index" });
    }, 500);
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "登录失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (hasJwtToken()) {
    uni.switchTab({ url: "/pages/dashboard/index" });
  }
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f4f7fb 0%, #edf2f8 52%, #eef3f9 100%);
  position: relative;
  overflow: hidden;
}

.page-glow {
  position: absolute;
  border-radius: 999rpx;
  filter: blur(12rpx);
  opacity: 0.75;
}

.page-glow-left {
  width: 320rpx;
  height: 320rpx;
  background: rgba(22, 119, 255, 0.1);
  left: -120rpx;
  top: 120rpx;
}

.page-glow-right {
  width: 260rpx;
  height: 260rpx;
  background: rgba(64, 169, 255, 0.14);
  right: -100rpx;
  top: 420rpx;
}

.content {
  min-height: 100vh;
  padding: 104rpx 48rpx 72rpx;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  position: relative;
  z-index: 1;
}

.logo-section {
  align-items: center;
  display: flex;
  flex-direction: column;
  margin-bottom: 56rpx;
}

.logo-wrap {
  width: 164rpx;
  height: 164rpx;
  border-radius: 46rpx;
  background: linear-gradient(135deg, #1b7cff 0%, #3d9bff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 24rpx 44rpx rgba(22, 119, 255, 0.22);
}

.logo-bolt {
  color: #ffffff;
  font-size: 78rpx;
  font-weight: 700;
  line-height: 1;
}

.title {
  margin-top: 24rpx;
  font-size: 58rpx;
  line-height: 1.2;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
  letter-spacing: 1rpx;
}

.subtitle {
  margin-top: 14rpx;
  color: #7d8797;
  text-align: center;
  font-size: 28rpx;
  line-height: 1.6;
  padding: 0 32rpx;
}

.card {
  width: 100%;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 32rpx;
  padding: 42rpx 34rpx 34rpx;
  box-shadow: 0 18rpx 40rpx rgba(15, 23, 42, 0.07);
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10rpx);
}

.card-header {
  margin-bottom: 26rpx;
}

.card-title {
  font-size: 38rpx;
  line-height: 1.3;
  font-weight: 700;
  color: #1f2937;
}

.card-desc {
  margin-top: 10rpx;
  font-size: 26rpx;
  line-height: 1.5;
  color: #8a93a3;
}

.field {
  margin-bottom: 22rpx;
}

.field-label {
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #5f6b7c;
  font-weight: 600;
}

.input-wrap {
  height: 92rpx;
  border: 1px solid #e3e8ef;
  background: #f8fafc;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  padding: 0 22rpx;
  box-sizing: border-box;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
}

.input-icon,
.eye-icon {
  color: #9aa4b2;
  font-size: 24rpx;
  line-height: 1;
  width: 34rpx;
  text-align: center;
  flex-shrink: 0;
}

.eye-icon {
  font-size: 18rpx;
}

.input {
  height: 100%;
  flex: 1;
  padding: 0 16rpx;
  font-size: 30rpx;
  color: #334155;
  background: transparent;
}

.input-placeholder {
  color: #a4acb9;
}

.btn {
  margin-top: 18rpx;
  height: 92rpx;
  line-height: 92rpx;
  background: linear-gradient(135deg, #1677ff 0%, #2f8bff 100%);
  color: #ffffff;
  border-radius: 24rpx;
  border: none;
  font-size: 34rpx;
  font-weight: 600;
  letter-spacing: 6rpx;
  box-shadow: 0 14rpx 28rpx rgba(22, 119, 255, 0.26);
}

.btn::after {
  border: none;
}

.helper-bar {
  margin-top: 22rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.helper-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #1677ff;
  flex-shrink: 0;
}

.helper-text {
  font-size: 24rpx;
  color: #8a93a3;
  line-height: 1.5;
}

.hint-box {
  margin-top: 28rpx;
  padding-top: 24rpx;
  border-top: 1px solid #edf1f5;
}

.hint-title {
  font-size: 28rpx;
  color: #4b5563;
  font-weight: 700;
}

.hint-row {
  margin-top: 14rpx;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.hint-key {
  color: #8b95a4;
  font-size: 26rpx;
  flex-shrink: 0;
}

.hint-value {
  color: #475569;
  font-size: 26rpx;
  text-align: right;
  word-break: break-all;
}
</style>
