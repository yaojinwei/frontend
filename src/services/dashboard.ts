import { httpRequest } from "@/utils/http";
import type { TbPageData, TbAlarm, TbDeviceInfo } from "@/types/thingsboard";
import { getCurrentUser, isTenantAdmin, isCustomerUser } from "./auth";

export const fetchDashboardStats = async () => {
  return {
    totalDevices: 10,
    onlineDevices: 8,
    onlineRate: 80,
    alertDevicesCount: 2,
    riskDevicesCount: 1,
    todayAlertCount: 3,
    todayRiskCount: 1,
    pendingAlerts: [] as import("@/types/thingsboard").DashboardPendingAlert[],
    loadRanking: [] as import("@/types/thingsboard").LoadRankingItem[],
    overloadCount: 1,
    loadRiskCount: 1
  };
};

export const fetchDeviceList = async () => {
  const user = getCurrentUser();
  
  if (!user) {
    throw new Error("用户未登录");
  }
  
  let devicePage: TbPageData<TbDeviceInfo>;
  
  if (isTenantAdmin()) {
    devicePage = await httpRequest<TbPageData<TbDeviceInfo>>({
      url: "/api/tenant/deviceInfos?pageSize=100&page=0&sortProperty=createdTime&sortOrder=DESC"
    });
  } else if (isCustomerUser() && user.customerId) {
    devicePage = await httpRequest<TbPageData<TbDeviceInfo>>({
      url: `/api/customer/${user.customerId.id}/deviceInfos?pageSize=100&page=0&sortProperty=createdTime&sortOrder=DESC`
    });
  } else {
    throw new Error("无权限获取设备列表");
  }
  
  const devices = devicePage.data || [];
  return devices.map(device => ({
    id: device.id.id,
    name: device.name || "未命名设备",
    label: device.label || device.name || "未配置位置",
    type: device.type || "默认设备",
    statusText: device.active ? "在线" : "离线",
    statusClass: device.active ? "online" : "offline",
    aLoad: 0,
    bLoad: 0,
    cLoad: 0,
    updatedAt: device.lastActivityTime ? new Date(device.lastActivityTime).toLocaleString() : "--"
  }));
};

export const fetchAlertList = async (status: "all" | "active" | "cleared" = "all") => {
  const statusMap: Record<string, string> = {
    all: "ANY",
    active: "ACTIVE",
    cleared: "CLEARED"
  };

  const alarmPage = await httpRequest<TbPageData<TbAlarm>>({
    url: `/api/alarms?searchStatus=${statusMap[status]}&pageSize=100&page=0&sortProperty=createdTime&sortOrder=DESC`
  });

  return (alarmPage.data || []).map(alarm => ({
    id: alarm.id.id,
    deviceName: alarm.originatorName || "未命名设备",
    type: alarm.type || "未知类型",
    severity: alarm.severity,
    severityText: alarm.severity === "CRITICAL" ? "严重" : alarm.severity === "MAJOR" ? "高危" : "预警",
    severityClass: alarm.severity === "CRITICAL" ? "critical" : alarm.severity === "MAJOR" ? "major" : "warning",
    status: alarm.status,
    statusText: alarm.status === "ACTIVE_UNACK" ? "待确认" : alarm.status === "ACTIVE_ACK" ? "处理中" : "已恢复",
    detail: JSON.stringify(alarm.details) || "暂无详情",
    createdAt: new Date(alarm.createdTime).toLocaleString()
  }));
};

export const acknowledgeAlarm = async (alarmId: string) => {
  await httpRequest({
    url: `/api/alarm/${alarmId}/ack`,
    method: "POST"
  });
};
