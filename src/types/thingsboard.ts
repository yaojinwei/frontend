export type Authority = 'SYS_ADMIN' | 'TENANT_ADMIN' | 'CUSTOMER_USER';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
}

export interface TbUser {
  id: TbEntityId;
  createdTime: number;
  tenantId?: TbEntityId;
  customerId?: TbEntityId;
  email: string;
  authority: Authority;
  firstName?: string;
  lastName?: string;
  phone?: string;
  name: string;
  additionalInfo?: Record<string, unknown>;
}

export interface TbPageData<T> {
  data: T[];
  totalPages: number;
  totalElements: number;
  pageSize: number;
  currentPage: number;
}

export interface TbEntityId {
  id: string;
  entityType: string;
}

export interface TbDeviceInfo {
  id: TbEntityId;
  name: string;
  label: string;
  type: string;
  active: boolean;
  lastActivityTime?: string;
  createdTime: number;
}

export interface TbAlarm {
  id: TbEntityId;
  type: string;
  severity: "CRITICAL" | "MAJOR" | "MINOR" | "WARNING" | "INDETERMINATE";
  status: "ACTIVE_UNACK" | "ACTIVE_ACK" | "CLEARED_UNACK" | "CLEARED_ACK";
  originatorName: string;
  details: Record<string, unknown>;
  createdTime: number;
  startTs: number;
  endTs?: number;
  assignee?: TbAuthUser;
  assigneeId?: TbEntityId;
  ackTs?: number;
  clearTs?: number;
}

export interface TbAuthUser {
  id: TbEntityId;
  email: string;
  firstName: string;
  lastName: string;
}

export interface TbCustomer {
  id: TbEntityId;
  name: string;
  title: string;
}

export interface TbTelemetryValue {
  ts: number;
  value: string;
}

export interface DeviceListItem {
  id: string;
  name: string;
  label: string;
  type: string;
  statusText: string;
  statusClass: string;
  aLoad: number;
  bLoad: number;
  cLoad: number;
  updatedAt: string;
}

export interface AlertListItem {
  id: string;
  deviceName: string;
  type: string;
  severity: string;
  severityText: string;
  severityClass: string;
  status: string;
  statusText: string;
  detail: string;
  createdAt: string;
}

export interface DashboardPendingAlert {
  id: string;
  deviceName: string;
  type: string;
  severity: string;
  status: "alert" | "risk";
  detail: string;
  startTime: string;
}

export interface LoadRankingItem {
  deviceId: string;
  deviceName: string;
  phase: "A" | "B" | "C";
  loadType: string;
  loadRate: number;
  power: number;
  trend: "up" | "down" | "flat";
  status: "normal" | "risk" | "overload";
}

export interface DashboardStatData {
  totalDevices: number;
  onlineDevices: number;
  onlineRate: number;
  alertDevicesCount: number;
  riskDevicesCount: number;
  todayAlertCount: number;
  todayRiskCount: number;
  pendingAlerts: DashboardPendingAlert[];
  loadRanking: LoadRankingItem[];
  overloadCount: number;
  loadRiskCount: number;
}

export interface AlertDetailItem extends AlertListItem {
  acknowledged: boolean;
  cleared: boolean;
  notes: Array<{ id: string; operator: string; time: string; content: string }>;
}

export interface TelemetryData {
  currentA: number[];
  currentB: number[];
  currentC: number[];
  voltageA: number[];
  voltageB: number[];
  voltageC: number[];
  powerA: number[];
  powerB: number[];
  powerC: number[];
  timestamp: number[];
}
