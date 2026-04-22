<template>
  <scroll-view class="page" scroll-y refresher-enabled :refresher-triggered="refreshing" @refresherrefresh="refreshData">
    <view class="header">
      <view>
        <view class="title">智慧用电监控</view>
        <view class="sub">{{ APP_CONFIG.siteName }}</view>
      </view>
      <view class="logo">⚡</view>
    </view>

    <view class="stats-grid">
      <view class="stats-row">
        <view class="stat-card" @click="navigateToDevices">
          <view class="stat-value">{{ stats.totalDevices }}</view>
          <view class="stat-label">设备总数</view>
        </view>
        <view class="stat-card" @click="navigateToDevices('online')">
          <view class="stat-value success">{{ stats.onlineDevices }}</view>
          <view class="stat-label">在线设备数</view>
          <view class="stat-sub">在线率 {{ stats.onlineRate }}%</view>
        </view>
        <view class="stat-card danger-border" @click="navigateToAlerts('alert')">
          <view class="stat-value danger">{{ stats.alertDevicesCount }}</view>
          <view class="stat-label">告警中设备数</view>
        </view>
      </view>
      <view class="stats-row">
        <view class="stat-card" @click="navigateToAlerts('risk')">
          <view class="stat-value warning">{{ stats.riskDevicesCount }}</view>
          <view class="stat-label">风险设备数</view>
        </view>
        <view class="stat-card" @click="navigateToAlerts('alert', 'today')">
          <view class="stat-value">{{ stats.todayAlertCount }}</view>
          <view class="stat-label">今日告警次数</view>
        </view>
        <view class="stat-card" @click="navigateToAlerts('risk', 'today')">
          <view class="stat-value">{{ stats.todayRiskCount }}</view>
          <view class="stat-label">今日风险次数</view>
        </view>
      </view>
    </view>

    <!-- 负载排行区域 -->
    <view class="section load-ranking-section">
      <view class="section-header">
        <view class="section-title-row">
          <text class="section-title">负载排行</text>
          <text class="section-subtitle">（按负载率排序）</text>
          <text v-if="stats.loadRanking.filter((i) => i.status === 'overload').length > 0" class="overload-badge">
            · 过载 {{ stats.loadRanking.filter((i) => i.status === 'overload').length }} 条
          </text>
        </view>
        <text class="view-all-link" @click="goToLoadMonitoring">查看全部→</text>
      </view>

      <view v-if="stats.loadRanking.length === 0" class="empty-load">暂无负载数据</view>

      <view v-else class="load-ranking-list">
        <view v-for="item in stats.loadRanking" :key="`${item.deviceId}-${item.phase}`" class="load-ranking-item" @click="handleLoadRankingClick(item)">
          <view class="load-ranking-left">
            <text class="load-ranking-device">{{ item.deviceName }} {{ item.phase }}相</text>
            <text class="load-ranking-type">· {{ item.loadType }}</text>
          </view>

          <view class="load-ranking-center">
            <text :class="['load-ranking-rate', getLoadRateTextClass(item.loadRate)]">
              {{ item.loadRate }}%
            </text>
            <view class="load-progress-bar">
              <view class="load-progress-fill" :class="getLoadRateFillClass(item.loadRate)" :style="{ width: `${Math.min(item.loadRate, 100)}%` }"></view>
            </view>
          </view>

          <view class="load-ranking-right">
            <text class="load-ranking-power">{{ item.power.toFixed(1) }} kW</text>
            <text class="trend-icon">{{ getTrendIcon(item.trend) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 待处理告警区域 -->
    <view class="section">
      <view class="section-title">待处理（{{ stats.pendingAlerts.length }}）</view>
      <view v-if="loading" class="loading">数据加载中...</view>
      <view v-else-if="stats.pendingAlerts.length === 0" class="empty">暂无待处理告警，一切正常</view>
      <view v-else>
        <view v-for="item in stats.pendingAlerts" :key="item.id" class="alert-item" @click="handleShowAlertDetail(item)">
          <view class="alert-top">
            <view class="alert-device">{{ item.deviceName }} · {{ item.type }}</view>
            <view :class="['alert-tag', item.status === 'alert' ? 'tag-danger' : 'tag-warning']">
              {{ item.status === "alert" ? "告警中" : "风险中" }}
            </view>
          </view>
          <view class="alert-time">{{ item.startTime }}</view>
          <view class="alert-detail">{{ item.detail }}</view>
          <view class="alert-actions">
            <button class="confirm-btn" @click.stop="handleConfirmAlert(item)">确认</button>
          </view>
        </view>
      </view>
    </view>

    <AlertDetailModal
      ref="alertDetailModal"
      :alert="selectedAlert"
      @confirm="handleModalConfirm"
      @add-note="handleModalAddNote"
    />
  </scroll-view>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { fetchDashboardStats, acknowledgeAlarm } from "../../services/dashboard";
import { hasJwtToken } from "../../services/auth";
import { APP_CONFIG } from "../../config/app-config";
import type { DashboardStatData, DashboardPendingAlert, AlertDetailItem } from "../../types/thingsboard";
import AlertDetailModal from "../../components/AlertDetailModal.vue";

const stats = ref<DashboardStatData>({
  totalDevices: 0,
  onlineDevices: 0,
  onlineRate: 0,
  alertDevicesCount: 0,
  riskDevicesCount: 0,
  todayAlertCount: 0,
  todayRiskCount: 0,
  pendingAlerts: [],
  loadRanking: [],
  overloadCount: 0,
  loadRiskCount: 0
});
const loading = ref(false);
const refreshing = ref(false);
const selectedAlert = ref<AlertDetailItem | null>(null);
const alertDetailModal = ref();

const loadData = async () => {
  if (!hasJwtToken()) {
    uni.reLaunch({ url: "/pages/login/index" });
    return;
  }
  loading.value = true;
  try {
    stats.value = await fetchDashboardStats();
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "获取首页数据失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

const refreshData = async () => {
  refreshing.value = true;
  await loadData();
  refreshing.value = false;
};

// 统计卡片跳转
const navigateToDevices = (filter?: "online" | "offline") => {
  uni.switchTab({ url: "/pages/devices/index" });
  // TODO: 设备页需要支持filter参数筛选
};

const navigateToAlerts = (tab: "alert" | "risk", dateFilter?: "today") => {
  uni.switchTab({ url: "/pages/alerts/index" });
  // TODO: 告警页需要支持tab和dateFilter参数
};

// 确认告警
const handleConfirmAlert = async (alert: DashboardPendingAlert) => {
  try {
    await acknowledgeAlarm(alert.id);
    uni.showToast({ title: "确认成功", icon: "success" });
    // 从列表中移除该告警
    stats.value.pendingAlerts = stats.value.pendingAlerts.filter((item) => item.id !== alert.id);
    // 刷新统计数据
    await loadData();
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "确认失败", icon: "none" });
  }
};

const handleShowAlertDetail = (alert: DashboardPendingAlert) => {
  selectedAlert.value = {
    id: alert.id,
    deviceName: alert.deviceName,
    type: alert.type,
    severity: alert.severity,
    severityText: alert.severity === "CRITICAL" ? "严重" : alert.severity === "MAJOR" ? "高危" : "预警",
    severityClass: alert.severity === "CRITICAL" ? "critical" : alert.severity === "MAJOR" ? "major" : "warning",
    status: alert.status === "alert" ? "ACTIVE_UNACK" : "ACTIVE_ACK",
    statusText: "告警中",
    detail: alert.detail,
    createdAt: alert.startTime,
    acknowledged: false,
    cleared: false,
    notes: []
  };
};

const handleModalConfirm = async (alertId: string) => {
  try {
    await acknowledgeAlarm(alertId);
    uni.showToast({ title: "确认成功", icon: "success" });
    // 从列表中移除该告警
    stats.value.pendingAlerts = stats.value.pendingAlerts.filter((item) => item.id !== alertId);
    // 刷新统计数据
    await loadData();
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "确认失败", icon: "none" });
  }
};

const handleModalAddNote = async (alertId: string, note: Omit<{ id: string; operator: string; time: string; content: string }, "id">) => {
  // TODO: 调用添加备注的API
  console.log("添加备注", alertId, note);
};

const getLoadRateTextClass = (rate: number) => {
  if (rate > 100) return "text-red";
  if (rate >= 70) return "text-yellow";
  return "text-green";
};

const getLoadRateFillClass = (rate: number) => {
  if (rate > 100) return "fill-red";
  if (rate >= 70) return "fill-yellow";
  return "fill-green";
};

const getTrendIcon = (trend: "up" | "down" | "flat") => {
  switch (trend) {
    case "up":
      return "↑";
    case "down":
      return "↓";
    default:
      return "→";
  }
};

const goToLoadMonitoring = () => {
  // TODO: 跳转到负载监控页面
  uni.showToast({ title: "功能开发中", icon: "none" });
};

const handleLoadRankingClick = (item: any) => {
  // 跳转到设备详情页并定位到该相
  uni.navigateTo({
    url: `/pages/device-detail/index?id=${item.deviceId}`
  });
};

onMounted(async () => {
  await loadData();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: #e6f4ff;
}

.header {
  padding: 24rpx 24rpx 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #d4edfc;
}

.title {
  font-size: 46rpx;
  color: #1f2329;
  font-weight: 700;
}

.sub {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #6b7280;
}

.logo {
  width: 84rpx;
  height: 84rpx;
  border-radius: 42rpx;
  background: #ffffff;
  color: #1677ff;
  font-size: 42rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stats-grid {
  padding: 16rpx 16rpx 0;
}

.stats-row {
  display: flex;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.stat-card {
  flex: 1;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 18rpx 10rpx;
  text-align: center;
  transition: opacity 0.2s;
}

.stat-card:active {
  opacity: 0.7;
}

.danger-border {
  border: 1px solid #fff2f0;
}

.stat-value {
  font-size: 52rpx;
  color: #1f2329;
  font-weight: 700;
}

.success {
  color: #52c41a;
}

.danger {
  color: #f5222d;
}

.warning {
  color: #fa8c16;
}

.stat-label {
  margin-top: 6rpx;
  color: #6b7280;
  font-size: 23rpx;
}

.stat-sub {
  margin-top: 4rpx;
  color: #9ca3af;
  font-size: 20rpx;
}

.section {
  background: #ffffff;
  margin-top: 12rpx;
  padding: 24rpx 20rpx 120rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.section-title-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2937;
}

.section-subtitle {
  font-size: 24rpx;
  color: #6b7280;
}

.overload-badge {
  font-size: 22rpx;
  color: #ef4444;
  background: #fef2f2;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
}

.view-all-link {
  font-size: 24rpx;
  color: #1677ff;
}

.load-ranking-section {
  background: #ffffff;
}

.empty-load {
  text-align: center;
  padding: 48rpx 0;
  color: #9ca3af;
  font-size: 26rpx;
}

.load-ranking-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.load-ranking-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx;
  background: #fafafa;
  border-radius: 12rpx;
}

.load-ranking-left {
  flex: 1.5;
}

.load-ranking-device {
  font-size: 26rpx;
  color: #374151;
  font-weight: 500;
}

.load-ranking-type {
  font-size: 22rpx;
  color: #6b7280;
}

.load-ranking-center {
  flex: 2;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.load-ranking-rate {
  font-size: 28rpx;
  font-weight: 700;
  width: 80rpx;
  text-align: right;
}

.load-progress-bar {
  flex: 1;
  height: 8rpx;
  background: #e5e7eb;
  border-radius: 4rpx;
  overflow: hidden;
}

.load-progress-fill {
  height: 100%;
  border-radius: 4rpx;
}

.fill-red {
  background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);
}

.fill-yellow {
  background: linear-gradient(90deg, #f97316 0%, #ea580c 100%);
}

.fill-green {
  background: linear-gradient(90deg, #52c41a 0%, #3fb950 100%);
}

.text-red {
  color: #ef4444;
}

.text-yellow {
  color: #f97316;
}

.text-green {
  color: #52c41a;
}

.load-ranking-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.load-ranking-power {
  font-size: 24rpx;
  color: #6b7280;
}

.trend-icon {
  font-size: 24rpx;
  font-weight: 700;
}

.trend-up {
  color: #ef4444;
}

.trend-down {
  color: #52c41a;
}

.trend-flat {
  color: #9ca3af;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 16rpx;
}

.loading,
.empty {
  text-align: center;
  color: #9ca3af;
  font-size: 25rpx;
  padding: 36rpx 0;
}

.alert-item {
  background: #fafafa;
  border-radius: 12rpx;
  padding: 14rpx;
  margin-bottom: 10rpx;
}

.alert-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10rpx;
}

.alert-device {
  font-size: 26rpx;
  color: #1f2937;
  font-weight: 600;
  flex: 1;
}

.alert-tag {
  padding: 2rpx 10rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
}

.tag-danger {
  color: #f5222d;
  background: #fff1f0;
}

.tag-warning {
  color: #fa8c16;
  background: #fff7e6;
}

.alert-time {
  margin-top: 6rpx;
  color: #9ca3af;
  font-size: 22rpx;
}

.alert-detail {
  margin-top: 6rpx;
  color: #6b7280;
  font-size: 24rpx;
  line-height: 1.5;
  word-break: break-all;
}

.alert-actions {
  margin-top: 12rpx;
  display: flex;
  justify-content: flex-end;
}

.confirm-btn {
  padding: 8rpx 20rpx;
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
