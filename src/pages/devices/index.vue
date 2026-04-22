<template>
  <scroll-view
    class="page"
    scroll-y
    refresher-enabled
    :refresher-triggered="refreshing"
    @refresherrefresh="refreshData"
  >
    <view class="hero">
      <view>
        <view class="hero-title">设备总览</view>
        <view class="hero-subtitle">实时查看设备状态、类型与三相负载分布</view>
      </view>
      <view class="hero-badge">{{ filteredDevices.length }} 台</view>
    </view>

    <view class="toolbar">
      <view class="search-box">
        <text class="search-icon">⌕</text>
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索设备名称 / 位置"
          placeholder-class="search-placeholder"
        />
      </view>
      <view class="filter-row">
        <view
          v-for="item in filterTabs"
          :key="item.value"
          :class="['filter-chip', statusFilter === item.value ? 'filter-chip-active' : '']"
          @click="statusFilter = item.value"
        >
          {{ item.label }}
        </view>
      </view>
    </view>

    <view v-if="loading" class="state-box">设备数据加载中...</view>
    <view v-else-if="filteredDevices.length === 0" class="state-box">暂无符合条件的设备</view>

    <view v-else class="list">
      <view v-for="item in filteredDevices" :key="item.id" class="device-card" @click="goToDeviceDetail(item.id)">
        <view class="device-head">
          <view>
            <view class="device-name">{{ item.name }}</view>
            <view class="device-meta">{{ item.label }} · {{ item.type }}</view>
          </view>
          <view :class="['status-tag', item.statusClass === 'online' ? 'status-online' : 'status-offline']">
            {{ item.statusText }}
          </view>
        </view>

        <view class="phase-panel">
          <view class="phase-row">
            <text class="phase-label">A相</text>
            <view class="phase-bar">
              <view class="phase-fill phase-a" :style="{ width: `${item.aLoad}%` }"></view>
            </view>
            <text class="phase-value">{{ item.aLoad }}%</text>
          </view>
          <view class="phase-row">
            <text class="phase-label">B相</text>
            <view class="phase-bar">
              <view class="phase-fill phase-b" :style="{ width: `${item.bLoad}%` }"></view>
            </view>
            <text class="phase-value">{{ item.bLoad }}%</text>
          </view>
          <view class="phase-row">
            <text class="phase-label">C相</text>
            <view class="phase-bar">
              <view class="phase-fill phase-c" :style="{ width: `${item.cLoad}%` }"></view>
            </view>
            <text class="phase-value">{{ item.cLoad }}%</text>
          </view>
        </view>

        <view class="device-footer">
          <text class="footer-label">最近同步</text>
          <text class="footer-value">{{ item.updatedAt }}</text>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { hasJwtToken } from "../../services/auth";
import { fetchDeviceList } from "../../services/dashboard";
import type { DeviceListItem } from "../../types/thingsboard";

const keyword = ref("");
const statusFilter = ref<"all" | "online" | "offline">("all");
const loading = ref(false);
const refreshing = ref(false);
const devices = ref<DeviceListItem[]>([]);

const filterTabs = [
  { label: "全部", value: "all" },
  { label: "在线", value: "online" },
  { label: "离线", value: "offline" }
] as const;

const filteredDevices = computed(() => {
  const key = keyword.value.trim().toLowerCase();
  return devices.value.filter((item) => {
    const matchStatus =
      statusFilter.value === "all"
        ? true
        : statusFilter.value === "online"
          ? item.statusClass === "online"
          : item.statusClass === "offline";

    const matchKeyword =
      !key ||
      item.name.toLowerCase().includes(key) ||
      item.label.toLowerCase().includes(key) ||
      item.type.toLowerCase().includes(key);

    return matchStatus && matchKeyword;
  });
});

const loadData = async () => {
  if (!hasJwtToken()) {
    uni.reLaunch({ url: "/pages/login/index" });
    return;
  }

  loading.value = true;
  try {
    devices.value = await fetchDeviceList();
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "获取设备列表失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

const refreshData = async () => {
  refreshing.value = true;
  await loadData();
  refreshing.value = false;
};

const goToDeviceDetail = (deviceId: string) => {
  uni.navigateTo({ url: `/pages/device-detail/index?id=${deviceId}` });
};

onMounted(async () => {
  await loadData();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: #f3f6fb;
}

.hero {
  padding: 28rpx 28rpx 22rpx;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20rpx;
  background: linear-gradient(135deg, #e8f3ff 0%, #f7fbff 100%);
}

.hero-title {
  font-size: 42rpx;
  font-weight: 700;
  color: #1f2937;
}

.hero-subtitle {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #6b7280;
  line-height: 1.6;
}

.hero-badge {
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: #1677ff;
  color: #fff;
  font-size: 24rpx;
  font-weight: 600;
  white-space: nowrap;
}

.toolbar {
  padding: 22rpx 24rpx 8rpx;
}

.search-box {
  height: 84rpx;
  background: #ffffff;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  padding: 0 22rpx;
  box-shadow: 0 8rpx 18rpx rgba(15, 23, 42, 0.04);
}

.search-icon {
  color: #94a3b8;
  font-size: 26rpx;
}

.search-input {
  flex: 1;
  height: 100%;
  padding-left: 14rpx;
  color: #334155;
  font-size: 28rpx;
}

.search-placeholder {
  color: #a4acb9;
}

.filter-row {
  display: flex;
  gap: 14rpx;
  margin-top: 18rpx;
}

.filter-chip {
  padding: 12rpx 22rpx;
  background: #ffffff;
  border-radius: 999rpx;
  color: #64748b;
  font-size: 24rpx;
}

.filter-chip-active {
  background: #1677ff;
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

.device-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.05);
  margin-bottom: 18rpx;
  transition: opacity 0.2s;
}

.device-card:active {
  opacity: 0.7;
}

.device-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20rpx;
}

.device-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2937;
}

.device-meta {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: #6b7280;
  line-height: 1.5;
}

.status-tag {
  min-width: 92rpx;
  text-align: center;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 600;
}

.status-online {
  background: #edfdf3;
  color: #16a34a;
}

.status-offline {
  background: #f1f5f9;
  color: #64748b;
}

.phase-panel {
  margin-top: 24rpx;
  padding: 18rpx 18rpx 6rpx;
  border-radius: 20rpx;
  background: #f8fafc;
}

.phase-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.phase-label {
  width: 38rpx;
  font-size: 24rpx;
  color: #475569;
  flex-shrink: 0;
}

.phase-bar {
  flex: 1;
  height: 16rpx;
  background: #e2e8f0;
  border-radius: 999rpx;
  overflow: hidden;
}

.phase-fill {
  height: 100%;
  border-radius: 999rpx;
}

.phase-a {
  background: linear-gradient(90deg, #4f9dff 0%, #1677ff 100%);
}

.phase-b {
  background: linear-gradient(90deg, #37c1b8 0%, #14b8a6 100%);
}

.phase-c {
  background: linear-gradient(90deg, #ffb04d 0%, #f59e0b 100%);
}

.phase-value {
  width: 66rpx;
  text-align: right;
  font-size: 22rpx;
  color: #475569;
  flex-shrink: 0;
}

.device-footer {
  margin-top: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 22rpx;
}

.footer-label {
  color: #94a3b8;
}

.footer-value {
  color: #475569;
}
</style>
