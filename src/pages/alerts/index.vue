<template>
  <scroll-view
    class="page"
    scroll-y
    refresher-enabled
    :refresher-triggered="refreshing"
    @refresherrefresh="refreshData"
  >
    <view class="header">
      <view class="header-title">告警中心</view>
      <view class="header-subtitle">集中查看严重、高危、预警事件与当前处理状态</view>
    </view>

    <view class="tab-row">
      <view
        v-for="item in tabs"
        :key="item.value"
        :class="['tab-item', activeTab === item.value ? 'tab-item-active' : '']"
        @click="switchTab(item.value)"
      >
        {{ item.label }}
      </view>
    </view>

    <view v-if="loading" class="state-box">告警数据加载中...</view>
    <view v-else-if="alerts.length === 0" class="state-box">当前没有对应状态的告警</view>

    <view v-else class="list">
      <view v-for="item in alerts" :key="item.id" class="alert-card">
        <view class="alert-head">
          <view class="alert-main">
            <view class="alert-device">{{ item.deviceName }}</view>
            <view class="alert-type">{{ item.type }}</view>
          </view>
          <view :class="['severity-tag', `severity-${item.severityClass}`]">
            {{ item.severityText }}
          </view>
        </view>

        <view class="status-row">
          <view class="status-badge">{{ item.statusText }}</view>
          <view class="time-text">{{ item.createdAt }}</view>
        </view>

        <view class="detail-box">{{ item.detail }}</view>

        <view v-if="!item.acknowledged" class="alert-actions">
          <button class="confirm-btn" @click.stop="handleConfirmAlert(item)">确认</button>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { hasJwtToken } from "../../services/auth";
import { fetchAlertList, acknowledgeAlarm } from "../../services/dashboard";
import type { AlertListItem } from "../../types/thingsboard";

const activeTab = ref<"all" | "active" | "cleared">("active");
const loading = ref(false);
const refreshing = ref(false);
const alerts = ref<AlertListItem[]>([]);

const tabs = [
  { label: "处理中", value: "active" },
  { label: "全部", value: "all" },
  { label: "已恢复", value: "cleared" }
] as const;

const loadData = async () => {
  if (!hasJwtToken()) {
    uni.reLaunch({ url: "/pages/login/index" });
    return;
  }

  loading.value = true;
  try {
    alerts.value = await fetchAlertList(activeTab.value);
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "获取告警列表失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

const switchTab = async (value: "all" | "active" | "cleared") => {
  if (activeTab.value === value) {
    return;
  }
  activeTab.value = value;
  await loadData();
};

const refreshData = async () => {
  refreshing.value = true;
  await loadData();
  refreshing.value = false;
};

const handleConfirmAlert = async (alert: AlertListItem) => {
  try {
    await acknowledgeAlarm(alert.id);
    uni.showToast({ title: "确认成功", icon: "success" });
    // 从列表中移除该告警或更新状态
    alerts.value = alerts.value.filter((item) => item.id !== alert.id);
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "确认失败", icon: "none" });
  }
};

onMounted(async () => {
  await loadData();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: #f5f7fb;
}

.header {
  padding: 28rpx 28rpx 18rpx;
  background: linear-gradient(180deg, #fff8f6 0%, #fffdfc 100%);
}

.header-title {
  font-size: 42rpx;
  font-weight: 700;
  color: #1f2937;
}

.header-subtitle {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #6b7280;
  line-height: 1.6;
}

.tab-row {
  display: flex;
  gap: 14rpx;
  padding: 18rpx 24rpx 10rpx;
}

.tab-item {
  padding: 14rpx 24rpx;
  border-radius: 999rpx;
  background: #ffffff;
  color: #64748b;
  font-size: 24rpx;
  box-shadow: 0 6rpx 14rpx rgba(15, 23, 42, 0.03);
}

.tab-item-active {
  background: #f97316;
  color: #ffffff;
}

.state-box {
  margin: 24rpx;
  padding: 48rpx 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  text-align: center;
  font-size: 26rpx;
  color: #94a3b8;
}

.list {
  padding: 8rpx 24rpx 120rpx;
}

.alert-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.05);
  margin-bottom: 18rpx;
}

.alert-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20rpx;
}

.alert-main {
  flex: 1;
}

.alert-device {
  font-size: 32rpx;
  color: #1f2937;
  font-weight: 700;
}

.alert-type {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #6b7280;
}

.severity-tag {
  min-width: 92rpx;
  text-align: center;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.severity-critical {
  color: #ffffff;
  background: #ef4444;
}

.severity-major {
  color: #ffffff;
  background: #f97316;
}

.severity-warning {
  color: #92400e;
  background: #fef3c7;
}

.severity-info {
  color: #0f766e;
  background: #ccfbf1;
}

.status-row {
  margin-top: 18rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16rpx;
}

.status-badge {
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 22rpx;
  font-weight: 600;
}

.time-text {
  font-size: 22rpx;
  color: #94a3b8;
}

.detail-box {
  margin-top: 18rpx;
  padding: 18rpx;
  border-radius: 18rpx;
  background: #f8fafc;
  color: #475569;
  font-size: 24rpx;
  line-height: 1.7;
  word-break: break-all;
}

.alert-actions {
  margin-top: 16rpx;
  display: flex;
  justify-content: flex-end;
}

.confirm-btn {
  padding: 10rpx 24rpx;
  background: #1677ff;
  color: #ffffff;
  border: none;
  border-radius: 8rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.confirm-btn::after {
  border: none;
}
</style>
