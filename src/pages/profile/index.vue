<template>
  <scroll-view class="page" scroll-y>
    <view class="top-card">
      <view class="avatar">{{ profile.name.charAt(0) || "用" }}</view>
      <view class="user-block">
        <view class="user-name">{{ profile.name }}</view>
        <view class="user-role">{{ profile.role }}</view>
      </view>
    </view>

    <view class="panel">
      <view class="menu-item" @click="showPasswordModal = true">
        <text class="menu-label">密码修改</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="showFeedbackModal = true">
        <text class="menu-label">意见反馈</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="showAboutModal = true">
        <text class="menu-label">关于我们</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="handleLogout">
        <text class="menu-label menu-danger">退出登录</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 密码修改弹窗 -->
    <uni-popup ref="passwordPopup" type="center" :safe-area="false">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">密码修改</text>
          <view class="modal-close" @click="showPasswordModal = false">×</view>
        </view>
        <view class="modal-content">
          <view class="form-field">
            <text class="field-label">原密码</text>
            <input v-model="passwordForm.old" class="field-input" password placeholder="请输入原密码" placeholder-class="input-placeholder" />
          </view>
          <view class="form-field">
            <text class="field-label">新密码</text>
            <input v-model="passwordForm.new" class="field-input" password placeholder="请输入新密码（6-20位）" placeholder-class="input-placeholder" />
          </view>
          <view class="form-field">
            <text class="field-label">确认新密码</text>
            <input v-model="passwordForm.confirm" class="field-input" password placeholder="请再次输入新密码" placeholder-class="input-placeholder" />
          </view>
        </view>
        <view class="modal-actions">
          <button class="modal-btn modal-btn-cancel" @click="showPasswordModal = false">取消</button>
          <button class="modal-btn modal-btn-confirm" :disabled="!isPasswordFormValid" @click="handleChangePassword">确定</button>
        </view>
      </view>
    </uni-popup>

    <!-- 意见反馈弹窗 -->
    <uni-popup ref="feedbackPopup" type="center" :safe-area="false">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">意见反馈</text>
          <view class="modal-close" @click="showFeedbackModal = false">×</view>
        </view>
        <view class="modal-content">
          <view class="form-field">
            <text class="field-label">反馈类型</text>
            <view class="feedback-types">
              <view
                v-for="type in feedbackTypes"
                :key="type.value"
                :class="['feedback-type-item', feedbackForm.type === type.value ? 'feedback-type-active' : '']"
                @click="feedbackForm.type = type.value"
              >
                {{ type.label }}
              </view>
            </view>
          </view>
          <view class="form-field">
            <text class="field-label">反馈内容</text>
            <textarea v-model="feedbackForm.content" class="field-textarea" placeholder="请详细描述您的问题或建议（限500字）" placeholder-class="input-placeholder" :maxlength="500" />
          </view>
          <view class="form-field">
            <text class="field-label">联系方式（选填）</text>
            <input v-model="feedbackForm.contact" class="field-input" placeholder="手机号或邮箱" placeholder-class="input-placeholder" />
          </view>
        </view>
        <view class="modal-actions">
          <button class="modal-btn modal-btn-cancel" @click="showFeedbackModal = false">取消</button>
          <button class="modal-btn modal-btn-confirm" :disabled="!feedbackForm.content.trim()" @click="handleSubmitFeedback">提交</button>
        </view>
      </view>
    </uni-popup>

    <!-- 关于我们弹窗 -->
    <uni-popup ref="aboutPopup" type="center" :safe-area="false">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">关于我们</text>
          <view class="modal-close" @click="showAboutModal = false">×</view>
        </view>
        <view class="modal-content">
          <view class="about-logo">⚡</view>
          <view class="about-name">智慧用电监控</view>
          <view class="about-version">版本 1.0.0</view>
          <view class="about-section">
            <view class="about-link" @click="openUserAgreement">《用户协议》</view>
            <text class="about-separator">·</text>
            <view class="about-link" @click="openPrivacyPolicy">《隐私政策》</view>
          </view>
          <view class="about-contact">客服电话：400-123-4567</view>
        </view>
        <view class="modal-actions">
          <button class="modal-btn modal-btn-confirm" @click="showAboutModal = false">关闭</button>
        </view>
      </view>
    </uni-popup>
  </scroll-view>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { APP_CONFIG } from "../../config/app-config";
import { clearAuth, fetchCurrentUser, hasJwtToken, loginWithPassword } from "../../services/auth";

const profile = reactive({
  name: "系统用户",
  role: "租户管理员",
  email: "--",
  tenantId: "--",
  customerId: "--",
  baseUrl: APP_CONFIG.tbBaseUrl
});

// 弹窗显示状态
const showPasswordModal = ref(false);
const showFeedbackModal = ref(false);
const showAboutModal = ref(false);

// 密码修改表单
const passwordForm = reactive({
  old: "",
  new: "",
  confirm: ""
});

// 意见反馈表单
const feedbackForm = reactive({
  type: "issue",
  content: "",
  contact: ""
});

const feedbackTypes = [
  { label: "问题反馈", value: "issue" },
  { label: "功能建议", value: "feature" },
  { label: "其他", value: "other" }
];

// 密码表单验证
const isPasswordFormValid = ref(false);

// 监听密码表单变化
const checkPasswordForm = () => {
  const { old, new: newPwd, confirm } = passwordForm;
  isPasswordFormValid.value = !!(
    old &&
    newPwd &&
    confirm &&
    newPwd.length >= 6 &&
    newPwd.length <= 20 &&
    newPwd === confirm
  );
};

// 修改密码
const handleChangePassword = async () => {
  if (!isPasswordFormValid.value) {
    uni.showToast({ title: "请检查输入", icon: "none" });
    return;
  }

  try {
    // TODO: 调用修改密码API
    // await changePassword(passwordForm.old, passwordForm.new);
    uni.showToast({ title: "密码修改成功", icon: "success" });
    showPasswordModal.value = false;
    // 重置表单
    passwordForm.old = "";
    passwordForm.new = "";
    passwordForm.confirm = "";
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "密码修改失败", icon: "none" });
  }
};

// 提交反馈
const handleSubmitFeedback = async () => {
  if (!feedbackForm.content.trim()) {
    uni.showToast({ title: "请输入反馈内容", icon: "none" });
    return;
  }

  try {
    // TODO: 调用提交反馈API
    uni.showToast({ title: "感谢您的反馈", icon: "success" });
    showFeedbackModal.value = false;
    // 重置表单
    feedbackForm.type = "issue";
    feedbackForm.content = "";
    feedbackForm.contact = "";
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "提交失败", icon: "none" });
  }
};

// 打开用户协议
const openUserAgreement = () => {
  uni.showToast({ title: "功能开发中", icon: "none" });
};

// 打开隐私政策
const openPrivacyPolicy = () => {
  uni.showToast({ title: "功能开发中", icon: "none" });
};

const loadProfile = async () => {
  if (!hasJwtToken()) {
    uni.reLaunch({ url: "/pages/login/index" });
    return;
  }

  try {
    const user = await fetchCurrentUser();
    const mergedName = `${user.firstName || ""}${user.lastName || ""}`.trim();
    profile.name = mergedName || user.name || user.email || "系统用户";
    profile.role = user.authority === "TENANT_ADMIN" ? "租户管理员" : user.authority || "系统用户";
    profile.email = user.email || "--";
    profile.tenantId = user.tenantId?.id || "--";
    profile.customerId = user.customerId?.id || "--";
  } catch (error) {
    const err = error as Error;
    uni.showToast({ title: err.message || "获取个人信息失败", icon: "none" });
  }
};

const handleLogout = () => {
  uni.showModal({
    title: "确认退出",
    content: "确定要退出登录吗？",
    success: (res) => {
      if (res.confirm) {
        clearAuth();
        uni.reLaunch({ url: "/pages/login/index" });
      }
    }
  });
};

onMounted(async () => {
  await loadProfile();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: #f5f7fb;
  padding: 24rpx 24rpx 120rpx;
  box-sizing: border-box;
}

.top-card {
  background: linear-gradient(135deg, #1677ff 0%, #5aa7ff 100%);
  border-radius: 28rpx;
  padding: 30rpx 26rpx;
  display: flex;
  align-items: center;
  gap: 22rpx;
  color: #ffffff;
  box-shadow: 0 16rpx 32rpx rgba(22, 119, 255, 0.2);
  margin-bottom: 24rpx;
}

.avatar {
  width: 92rpx;
  height: 92rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 38rpx;
  font-weight: 700;
}

.user-block {
  flex: 1;
}

.user-name {
  font-size: 34rpx;
  font-weight: 700;
}

.user-role {
  margin-top: 10rpx;
  font-size: 24rpx;
  opacity: 0.9;
}

.panel {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 12rpx 24rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.05);
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1px solid #f3f4f6;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-label {
  font-size: 28rpx;
  color: #1f2937;
}

.menu-danger {
  color: #ef4444;
}

.menu-arrow {
  font-size: 40rpx;
  color: #d1d5db;
  font-weight: 300;
}

// 弹窗样式
.modal {
  width: 600rpx;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx;
  border-bottom: 1px solid #f3f4f6;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
}

.modal-close {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  color: #9ca3af;
  line-height: 1;
}

.modal-content {
  padding: 24rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.form-field {
  margin-bottom: 20rpx;
}

.field-label {
  display: block;
  font-size: 26rpx;
  color: #4b5563;
  margin-bottom: 10rpx;
}

.field-input,
.field-textarea {
  width: 100%;
  padding: 16rpx;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #1f2937;
  box-sizing: border-box;
}

.field-textarea {
  height: 180rpx;
  resize: none;
}

.input-placeholder {
  color: #9ca3af;
}

.feedback-types {
  display: flex;
  gap: 12rpx;
}

.feedback-type-item {
  flex: 1;
  padding: 12rpx 16rpx;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8rpx;
  text-align: center;
  font-size: 24rpx;
  color: #6b7280;
}

.feedback-type-active {
  background: #eff6ff;
  border-color: #1677ff;
  color: #1677ff;
}

.modal-actions {
  display: flex;
  gap: 16rpx;
  padding: 24rpx;
  border-top: 1px solid #f3f4f6;
}

.modal-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  border-radius: 12rpx;
  font-size: 28rpx;
  font-weight: 500;
  border: none;
}

.modal-btn::after {
  border: none;
}

.modal-btn-cancel {
  background: #f3f4f6;
  color: #6b7280;
}

.modal-btn-confirm {
  background: #1677ff;
  color: #ffffff;
}

.modal-btn-confirm:disabled {
  background: #d1d5db;
  color: #9ca3af;
}

// 关于我们样式
.about-logo {
  text-align: center;
  font-size: 80rpx;
  margin-bottom: 16rpx;
}

.about-name {
  text-align: center;
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8rpx;
}

.about-version {
  text-align: center;
  font-size: 24rpx;
  color: #9ca3af;
  margin-bottom: 32rpx;
}

.about-section {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.about-link {
  font-size: 26rpx;
  color: #1677ff;
}

.about-separator {
  color: #d1d5db;
}

.about-contact {
  text-align: center;
  font-size: 26rpx;
  color: #6b7280;
}
</style>