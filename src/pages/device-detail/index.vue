<template>
  <scroll-view class="page" scroll-y>
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <view class="header-title">设备详情</view>
    </view>

    <view v-if="loading" class="loading">数据加载中...</view>

    <view v-else-if="device" class="content">
      <!-- 设备信息头部 -->
      <view class="device-header">
        <view class="device-name-row">
          <view class="device-name">{{ device.name }}</view>
          <view class="alert-badges">
            <view v-if="device.alertCount > 0" class="badge-red">{{ device.alertCount }}</view>
            <view v-if="device.riskCount > 0" class="badge-orange">{{ device.riskCount }}</view>
          </view>
        </view>
        <view class="device-id">设备编号：{{ deviceId }}</view>
        <view class="status-row">
          <view :class="['status-dot', device.active ? 'status-online' : 'status-offline']"></view>
          <text class="status-text">{{ device.active ? "在线" : "离线" }}</text>
          <text class="separator">·</text>
          <text class="last-active">最后在线：{{ formatTime(device.lastActivityTime) }}</text>
        </view>
        <view class="device-location">
          <text class="location-label">地址：</text>
          <text class="location-value">{{ device.label || "--" }}</text>
        </view>
      </view>

      <!-- 实时数据三宫格 -->
      <view class="realtime-section">
        <view class="section-title-row">
          <text class="section-title">实时数据</text>
          <view class="refresh-btn" @click="refreshDeviceData">
            <text class="refresh-icon">↻</text>
          </view>
        </view>

        <view class="phases-grid">
          <view v-for="phase in device.phases" :key="phase.name" class="phase-card" @click="handleShowPhaseDetail(phase)">
            <view class="phase-name">{{ phase.name }}相</view>
            <view class="phase-type">{{ phase.type || "--" }}</view>

            <view class="metric-row">
              <text class="metric-label">电压</text>
              <text class="metric-value">{{ phase.voltage || "--" }} V</text>
            </view>

            <view class="metric-row">
              <text class="metric-label">电流</text>
              <text :class="['metric-value', phase.currentAlert ? 'value-alert' : '']">
                {{ phase.current || "--" }} A
              </text>
            </view>

            <view class="metric-row">
              <text class="metric-label">负载率</text>
              <text :class="['metric-value', getLoadRateColor(phase.loadRate)]">
                {{ phase.loadRate || 0 }}%
              </text>
            </view>

            <view class="progress-bar">
              <view
                class="progress-fill"
                :class="getLoadRateClass(phase.loadRate)"
                :style="{ width: `${Math.min(phase.loadRate || 0, 100)}%` }"
              ></view>
            </view>

            <view class="metric-row">
              <text class="metric-label">功率</text>
              <text class="metric-value">{{ phase.power || "--" }} kW</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 告警记录 -->
      <view class="alerts-section">
        <view class="section-title-row">
          <text class="section-title">告警/风险记录</text>
          <text class="view-all" @click="goToAlerts">查看全部({{ deviceAlerts.length }})→</text>
        </view>

        <view v-if="deviceAlerts.length === 0" class="empty-alerts">暂无告警记录</view>

        <view v-else class="alerts-list">
          <view v-for="alert in deviceAlerts.slice(0, 3)" :key="alert.id" class="alert-item" @click="handleShowAlertDetail(alert)">
            <view class="alert-header">
              <text class="alert-phase">{{ alert.phase }}</text>
              <text class="alert-type">{{ alert.type }}</text>
              <text class="alert-severity">{{ alert.severityText }}</text>
            </view>
            <view class="alert-status-row">
              <text class="alert-status">{{ alert.statusText }}</text>
              <text class="alert-time">{{ alert.createdAt }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="error">设备不存在</view>
  </scroll-view>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { httpRequest } from "../../utils/http";
import type { TbDeviceInfo, TbPageData } from "../../types/thingsboard";

const deviceId = ref("");
const device = ref<any>(null);
const loading = ref(false);
const deviceAlerts = ref<any[]>([]);

onLoad((options: any) => {
  deviceId.value = options.id || "";
  loadDeviceDetail();
});

const formatTime = (timestamp?: number) => {
  if (!timestamp) return "--";
  const date = new Date(timestamp);
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  const hh = `${date.getHours()}`.padStart(2, "0");
  const mm = `${date.getMinutes()}`.padStart(2, "0");
  const ss = `${date.getSeconds()}`.padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
};

const getLoadRateColor = (rate: number) => {
  if (!rate) return "";
  if (rate > 100) return "text-red";
  if (rate >= 70) return "text-yellow";
  return "text-green";
};

const getLoadRateClass = (rate: number) => {
  if (!rate) return "progress-gray";
  if (rate > 100) return "progress-red";
  if (rate >= 70) return "progress-yellow";
  return "progress-green";
};

const loadDeviceDetail = async () => {
  if (!deviceId.value) {
    uni.showToast({ title: "设备ID不能为空", icon: "none" });
    return;
  }

  loading.value = true;
  try {
    // 获取设备信息
    const deviceInfo = await httpRequest<TbDeviceInfo>({
      url: `/api/device/${deviceId.value}`
    });

    // 获取设备遥测数据
    const telemetry = await httpRequest<any>({
      url: `/api/plugins/telemetry/DEVICE/${deviceId.value}/values/timeseries?keys=currentA,currentB,currentC,voltageA,voltageB,voltageC,powerA,powerB,powerC,loadTypeA,loadTypeB,loadTypeC`
    });

    // 获取设备告警
    const alarmPage = await httpRequest<TbPageData<any>>({
      url: `/api/alarm/DEVICE/${deviceId.value}?pageSize=20&page=0&sortProperty=createdTime&sortOrder=DESC`
    });

    // 构建设备数据
    device.value = {
      id: deviceInfo.id,
      name: deviceInfo.name,
      label: deviceInfo.label,
      type: deviceInfo.type,
      active: deviceInfo.active,
      lastActivityTime: deviceInfo.lastActivityTime,
      alertCount: alarmPage.data?.filter((a: any) => a.severity === "CRITICAL" || a.severity === "MAJOR").length || 0,
      riskCount: alarmPage.data?.filter((a: any) => a.severity === "WARNING" || a.severity === "INDETERMINATE").length || 0,
      phases: ["A", "B", "C"].map((phase) => {
        const current = telemetry[`current${phase}`]?.[0]?.value;
        const voltage = telemetry[`voltage${phase}`]?.[0]?.value;
        const power = telemetry[`power${phase}`]?.[0]?.value;
        const loadRate = current ? Math.min(100, Math.round((parseFloat(current) / 100) * 100)) : 0;

        return {
          name: phase,
          type: telemetry[`loadType${phase}`]?.[0]?.value || "--",
          voltage: voltage ? parseFloat(voltage).toFixed(1) : null,
          current: current ? parseFloat(current).toFixed(1) : null,
          power: power ? parseFloat(power).toFixed(1) : null,
          loadRate,
          currentAlert: current && parseFloat(current) > 120
        };
      })
    };

    // 构建告警列表
    deviceAlerts.value = (alarmPage.data || []).map((alarm: any) => ({
      id: alarm.id.id,
      phase: alarm.originatorName?.split("·")?.[1]?.trim()?.replace("相", "") || "--",
      type: alarm.type || "未知类型",
      severity: alarm.severity,
      severityText: alarm.severity === "CRITICAL" ? "严重" : alarm.severity === "MAJOR" ? "高危" : "预警",
      status: alarm.status,
      statusText: alarm.status === "ACTIVE_UNACK" ? "待确认" : alarm.status === "ACTIVE_ACK" ? "处理中" : "已恢复",
      detail: alarm.details ? JSON.stringify(alarm.details) : "暂无详情",
      createdAt: formatTime(alarm.createdTime)
    }));
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "获取设备详情失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

const refreshDeviceData = () => {
  loadDeviceDetail();
};

const goBack = () => {
  uni.navigateBack();
};

const goToAlerts = () => {
  uni.switchTab({ url: "/pages/alerts/index" });
};

const handleShowPhaseDetail = (phase: any) => {
  // TODO: 显示相详情弹窗
  console.log("显示相详情", phase);
};

const handleShowAlertDetail = (alert: any) => {
  // TODO: 显示告警详情弹窗
  console.log("显示告警详情", alert);
};

onMounted(() => {
  // 页面已挂载
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  height: 88rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 40rpx;
  color: #1f2937;
}

.header-title {
  flex: 1;
  text-align: center;
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
  margin-right: 48rpx;
}

.loading,
.error {
  text-align: center;
  padding: 120rpx 24rpx;
  color: #9ca3af;
  font-size: 28rpx;
}

.content {
  padding: 24rpx;
  padding-bottom: 120rpx;
}

.device-header {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.device-name-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 12rpx;
}

.device-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #1f2937;
  flex: 1;
}

.alert-badges {
  display: flex;
  gap: 8rpx;
}

.badge-red,
.badge-orange {
  min-width: 36rpx;
  height: 36rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  font-weight: 600;
  padding: 0 8rpx;
}

.badge-red {
  background: #ef4444;
  color: #ffffff;
}

.badge-orange {
  background: #f97316;
  color: #ffffff;
}

.device-id {
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 12rpx;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 12rpx;
}

.status-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
}

.status-online {
  background: #52c41a;
}

.status-offline {
  background: #9ca3af;
}

.status-text {
  font-size: 26rpx;
  color: #4b5563;
}

.separator {
  color: #d1d5db;
}

.last-active {
  font-size: 24rpx;
  color: #9ca3af;
}

.device-location {
  font-size: 24rpx;
  color: #6b7280;
}

.location-label {
  color: #9ca3af;
}

.realtime-section,
.alerts-section {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2937;
}

.refresh-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.refresh-icon {
  font-size: 32rpx;
  color: #1677ff;
}

.view-all {
  font-size: 24rpx;
  color: #1677ff;
}

.phases-grid {
  display: flex;
  gap: 16rpx;
}

.phase-card {
  flex: 1;
  background: #f9fafb;
  border-radius: 16rpx;
  padding: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.phase-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #1f2937;
}

.phase-type {
  font-size: 22rpx;
  color: #9ca3af;
}

.metric-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  font-size: 22rpx;
  color: #6b7280;
}

.metric-value {
  font-size: 24rpx;
  color: #1f2937;
  font-weight: 500;
}

.value-alert {
  color: #ef4444;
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

.progress-bar {
  height: 8rpx;
  background: #e5e7eb;
  border-radius: 4rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4rpx;
  transition: width 0.3s;
}

.progress-red {
  background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);
}

.progress-yellow {
  background: linear-gradient(90deg, #f97316 0%, #ea580c 100%);
}

.progress-green {
  background: linear-gradient(90deg, #52c41a 0%, #3fb950 100%);
}

.progress-gray {
  background: #d1d5db;
}

.empty-alerts {
  text-align: center;
  padding: 48rpx 0;
  color: #9ca3af;
  font-size: 26rpx;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.alert-item {
  background: #fafafa;
  border-radius: 12rpx;
  padding: 16rpx;
  border-left: 4rpx solid #f97316;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 8rpx;
}

.alert-phase {
  font-size: 26rpx;
  font-weight: 600;
  color: #1f2937;
}

.alert-type {
  font-size: 22rpx;
  color: #6b7280;
}

.alert-severity {
  margin-left: auto;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
  font-weight: 600;
  background: #fff7e6;
  color: #f97316;
}

.alert-status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-status {
  font-size: 22rpx;
  color: #6b7280;
}

.alert-time {
  font-size: 22rpx;
  color: #9ca3af;
}
</style>
