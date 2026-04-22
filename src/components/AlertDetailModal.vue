<template>
  <view v-if="visible" class="modal-overlay" @click="handleClose">
    <view class="modal-content" @click.stop>
      <view class="modal-header">
        <view class="modal-title">告警详情</view>
        <text class="close-btn" @click="handleClose">×</text>
      </view>
      
      <view v-if="alert" class="modal-body">
        <view class="detail-row">
          <text class="detail-label">设备名称</text>
          <text class="detail-value">{{ alert.deviceName }}</text>
        </view>
        <view class="detail-row">
          <text class="detail-label">告警类型</text>
          <text class="detail-value">{{ alert.type }}</text>
        </view>
        <view class="detail-row">
          <text class="detail-label">严重程度</text>
          <text :class="['detail-value', 'severity-' + alert.severityClass]">{{ alert.severityText }}</text>
        </view>
        <view class="detail-row">
          <text class="detail-label">状态</text>
          <text class="detail-value">{{ alert.statusText }}</text>
        </view>
        <view class="detail-row">
          <text class="detail-label">发生时间</text>
          <text class="detail-value">{{ alert.createdAt }}</text>
        </view>
        <view class="detail-row">
          <text class="detail-label">详情</text>
          <text class="detail-value detail-content">{{ alert.detail }}</text>
        </view>
        
        <view v-if="alert.notes && alert.notes.length > 0" class="notes-section">
          <view class="notes-title">备注记录</view>
          <view v-for="note in alert.notes" :key="note.id" class="note-item">
            <view class="note-header">
              <text class="note-operator">{{ note.operator }}</text>
              <text class="note-time">{{ note.time }}</text>
            </view>
            <text class="note-content">{{ note.content }}</text>
          </view>
        </view>
      </view>
      
      <view class="modal-footer">
        <button class="btn btn-default" @click="handleClose">关闭</button>
        <button class="btn btn-primary" @click="handleConfirm">确认告警</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { AlertDetailItem } from '@/types/thingsboard';

interface Props {
  alert: AlertDetailItem | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  confirm: [alertId: string];
  addNote: [alertId: string, note: { operator: string; time: string; content: string }];
}>();

const visible = ref(false);

watch(() => props.alert, (newAlert) => {
  visible.value = !!newAlert;
});

const handleClose = () => {
  visible.value = false;
};

const handleConfirm = () => {
  if (props.alert) {
    emit('confirm', props.alert.id);
    handleClose();
  }
};
</script>

<style scoped lang="scss">
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 90%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1px solid #eee;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.close-btn {
  font-size: 48rpx;
  color: #999;
  line-height: 1;
}

.modal-body {
  padding: 24rpx 32rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.detail-row {
  display: flex;
  margin-bottom: 20rpx;
}

.detail-label {
  width: 160rpx;
  color: #666;
  font-size: 28rpx;
  flex-shrink: 0;
}

.detail-value {
  flex: 1;
  color: #333;
  font-size: 28rpx;
  word-break: break-all;
}

.detail-content {
  line-height: 1.6;
}

.severity-critical {
  color: #f56c6c;
  font-weight: 600;
}

.severity-major {
  color: #e6a23c;
  font-weight: 600;
}

.severity-warning {
  color: #409eff;
}

.notes-section {
  margin-top: 32rpx;
  padding-top: 24rpx;
  border-top: 1px solid #eee;
}

.notes-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.note-item {
  padding: 16rpx;
  background: #f5f7fa;
  border-radius: 8rpx;
  margin-bottom: 12rpx;
}

.note-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.note-operator {
  font-size: 24rpx;
  color: #409eff;
}

.note-time {
  font-size: 24rpx;
  color: #999;
}

.note-content {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.modal-footer {
  display: flex;
  padding: 24rpx 32rpx;
  border-top: 1px solid #eee;
  gap: 20rpx;
}

.btn {
  flex: 1;
  height: 72rpx;
  line-height: 72rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  border: none;
}

.btn-default {
  background: #f5f7fa;
  color: #666;
}

.btn-primary {
  background: #409eff;
  color: #fff;
}
</style>
