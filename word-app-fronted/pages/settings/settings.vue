<template>
  <view class="settings-page">
    <!-- 顶部导航 -->
    <view class="settings-header">
      <button class="back-btn common-card card-hover" @click="goBack">
        <uni-icons type="arrow-left" size="32" color="#ffffff" />
      </button>
      <text class="header-title">设置</text>
    </view>

    <!-- 用户信息 -->
    <view class="user-section common-card">
      <view class="user-info">
        <view class="avatar">
          <uni-icons type="person" size="48" color="#ffffff" />
        </view>
        <view class="user-details">
          <text class="username">{{ userInfo.username }}</text>
          <text class="user-email">{{ userInfo.email }}</text>
        </view>
        <button class="edit-btn common-card card-hover" @click="editProfile">
          <uni-icons type="compose" size="24" color="#ffffff" />
        </button>
      </view>
    </view>

    <!-- 账号管理 -->
    <view class="section common-card">
      <view class="section-title">账号管理</view>
      <view class="menu-list">
        <view class="menu-item common-card card-hover" @click="editProfile">
          <uni-icons type="person" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">个人信息</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="changePassword">
          <uni-icons type="locked" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">修改密码</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="manageSubscription">
          <uni-icons type="vip" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">会员管理</text>
          <view class="menu-badge" v-if="!isVIP">免费版</view>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
      </view>
    </view>

    <!-- 学习设置 -->
    <view class="section common-card">
      <view class="section-title">学习设置</view>
      <view class="menu-list">
        <view class="menu-item common-card card-hover">
          <view class="menu-left">
            <uni-icons type="sound" size="32" color="rgba(111, 168, 255, 0.8)" />
            <text class="menu-text">自动发音</text>
          </view>
          <switch :checked="autoPronunciation" @change="toggleAutoPronunciation" color="rgba(111, 168, 255, 0.8)" />
        </view>
        <view class="menu-item common-card card-hover">
          <view class="menu-left">
            <uni-icons type="notification" size="32" color="rgba(111, 168, 255, 0.8)" />
            <text class="menu-text">学习提醒</text>
          </view>
          <switch :checked="studyReminder" @change="toggleStudyReminder" color="rgba(111, 168, 255, 0.8)" />
        </view>
        <view class="menu-item common-card card-hover" @click="setDailyTarget">
          <uni-icons type="flag" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">每日目标</text>
          <text class="menu-value">{{ dailyTarget }}词/天</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="setReminderTime" v-if="studyReminder">
          <uni-icons type="time" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">提醒时间</text>
          <text class="menu-value">{{ reminderTime }}</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
      </view>
    </view>

    <!-- 个性化设置 -->
    <view class="section common-card">
      <view class="section-title">个性化设置</view>
      <view class="menu-list">
        <view class="menu-item common-card card-hover" @click="changeTheme">
          <uni-icons type="gear" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">主题设置</text>
          <text class="menu-value">{{ currentTheme === 'light' ? '浅色' : '深色' }}</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="clearCache">
          <uni-icons type="trash" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">清除缓存</text>
          <text class="menu-value">{{ cacheSize }}</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="exportData">
          <uni-icons type="upload" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">导出学习数据</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
      </view>
    </view>

    <!-- 关于与支持 -->
    <view class="section common-card">
      <view class="section-title">关于与支持</view>
      <view class="menu-list">
        <view class="menu-item common-card card-hover" @click="showAbout">
          <uni-icons type="info" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">关于我们</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="contactSupport">
          <uni-icons type="help" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">帮助与反馈</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
        <view class="menu-item common-card card-hover" @click="checkUpdate">
          <uni-icons type="loop" size="32" color="rgba(111, 168, 255, 0.8)" />
          <text class="menu-text">检查更新</text>
          <text class="menu-value">v1.0.0</text>
          <uni-icons type="arrowright" size="28" color="#ccc" />
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="logout-btn common-card card-hover" @click="logout">
        <text>退出登录</text>
      </button>
    </view>

    <!-- 修改目标弹窗 -->
    <uni-popup ref="targetPopup" type="dialog">
      <uni-popup-dialog
        type="info"
        title="设置每日目标"
        :before-close="true"
        @close="closeTargetPopup"
        @confirm="confirmDailyTarget"
      >
        <view class="target-content">
          <text class="target-label">每日学习单词数</text>
          <view class="target-controls">
            <button class="target-btn common-card card-hover" @click="decreaseTarget">-</button>
            <text class="target-value">{{ tempDailyTarget }}</text>
            <button class="target-btn common-card card-hover" @click="increaseTarget">+</button>
          </view>
          <text class="target-tip">建议每日学习 20-50 个单词</text>
        </view>
      </uni-popup-dialog>
    </uni-popup>

    <!-- 设置提醒时间弹窗 -->
    <uni-popup ref="timePopup" type="dialog">
      <uni-popup-dialog
        type="info"
        title="设置提醒时间"
        :before-close="true"
        @close="closeTimePopup"
        @confirm="confirmReminderTime"
      >
        <view class="time-content">
          <text class="time-label">每日学习提醒时间</text>
          <picker mode="time" :value="tempReminderTime" @change="onTimeChange">
            <view class="time-picker">
              {{ tempReminderTime }}
            </view>
          </picker>
        </view>
      </uni-popup-dialog>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userInfo: {
        username: '用户名',
        email: 'user@example.com'
      },
      isVIP: false,
      autoPronunciation: true,
      studyReminder: true,
      dailyTarget: 20,
      reminderTime: '20:00',
      currentTheme: 'light',
      cacheSize: '12.5MB',
      tempDailyTarget: 20,
      tempReminderTime: '20:00'
    }
  },
  onLoad() {
    this.loadUserInfo()
    this.loadSettings()
  },
  methods: {
    loadUserInfo() {
      const user = uni.getStorageSync('currentUser')
      if (user) {
        this.userInfo = user
      }
    },

    loadSettings() {
      const settings = uni.getStorageSync('userSettings') || {}
      this.autoPronunciation = settings.autoPronunciation !== false
      this.studyReminder = settings.studyReminder || false
      this.dailyTarget = settings.dailyTarget || 20
      this.reminderTime = settings.reminderTime || '20:00'
      this.currentTheme = settings.theme || 'light'
      
      this.tempDailyTarget = this.dailyTarget
      this.tempReminderTime = this.reminderTime
    },

    saveSettings() {
      const settings = {
        autoPronunciation: this.autoPronunciation,
        studyReminder: this.studyReminder,
        dailyTarget: this.dailyTarget,
        reminderTime: this.reminderTime,
        theme: this.currentTheme
      }
      uni.setStorageSync('userSettings', settings)
    },

    goBack() {
      uni.navigateBack()
    },

    editProfile() {
      uni.showToast({
        title: '个人信息编辑功能开发中',
        icon: 'none'
      })
    },

    changePassword() {
      uni.showToast({
        title: '修改密码功能开发中',
        icon: 'none'
      })
    },

    manageSubscription() {
      uni.showToast({
        title: '会员管理功能开发中',
        icon: 'none'
      })
    },

    toggleAutoPronunciation(e) {
      this.autoPronunciation = e.detail.value
      this.saveSettings()
    },

    toggleStudyReminder(e) {
      this.studyReminder = e.detail.value
      this.saveSettings()
    },

    setDailyTarget() {
      this.tempDailyTarget = this.dailyTarget
      this.$refs.targetPopup.open()
    },

    closeTargetPopup() {
      this.$refs.targetPopup.close()
    },

    confirmDailyTarget() {
      this.dailyTarget = this.tempDailyTarget
      this.saveSettings()
      uni.showToast({
        title: '每日目标已更新',
        icon: 'success'
      })
      this.closeTargetPopup()
    },

    decreaseTarget() {
      if (this.tempDailyTarget > 5) {
        this.tempDailyTarget -= 5
      }
    },

    increaseTarget() {
      if (this.tempDailyTarget < 100) {
        this.tempDailyTarget += 5
      }
    },

    setReminderTime() {
      this.tempReminderTime = this.reminderTime
      this.$refs.timePopup.open()
    },

    closeTimePopup() {
      this.$refs.timePopup.close()
    },

    confirmReminderTime() {
      this.reminderTime = this.tempReminderTime
      this.saveSettings()
      uni.showToast({
        title: '提醒时间已更新',
        icon: 'success'
      })
      this.closeTimePopup()
    },

    onTimeChange(e) {
      this.tempReminderTime = e.detail.value
    },

    changeTheme() {
      uni.showActionSheet({
        itemList: ['浅色模式', '深色模式'],
        success: (res) => {
          this.currentTheme = res.tapIndex === 0 ? 'light' : 'dark'
          this.saveSettings()
          uni.showToast({
            title: '主题已切换',
            icon: 'success'
          })
        }
      })
    },

    clearCache() {
      uni.showModal({
        title: '清除缓存',
        content: '确定要清除所有缓存数据吗？',
        success: (res) => {
          if (res.confirm) {
            // 模拟清除缓存
            this.cacheSize = '0MB'
            uni.showToast({
              title: '缓存已清除',
              icon: 'success'
            })
          }
        }
      })
    },

    exportData() {
      uni.showToast({
        title: '数据导出功能开发中',
        icon: 'none'
      })
    },

    showAbout() {
      uni.showModal({
        title: '关于单词记忆大师',
        content: '版本：1.0.0\n一款智能高效的单词学习应用',
        showCancel: false
      })
    },

    contactSupport() {
      uni.showToast({
        title: '帮助与反馈功能开发中',
        icon: 'none'
      })
    },

    checkUpdate() {
      uni.showToast({
        title: '已是最新版本',
        icon: 'success'
      })
    },

    logout() {
      uni.showModal({
        title: '退出登录',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            // 清除用户数据
            uni.removeStorageSync('token')
            uni.removeStorageSync('currentUser')
            uni.removeStorageSync('userSettings')
            
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            })
            
            setTimeout(() => {
              uni.reLaunch({
                url: '/pages/login/login'
              })
            }, 1500)
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.settings-page {
  padding: 30rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
}

.settings-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 30rpx;
  position: relative;
}

.back-btn {
  width: 80rpx;
  height: 80rpx;
  padding: 0;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
}

.header-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #333;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  text-shadow: 0 2rpx 4rpx rgba(0,0,0,0.1);
  text-align: center;
}

.user-section {
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-details {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.username {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.user-email {
  font-size: 26rpx;
  color: #666;
}

.edit-btn {
  width: 60rpx;
  height: 60rpx;
  padding: 0;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section {
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  margin-bottom: 20rpx;
  color: #333;
}

.menu-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 25rpx;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex: 1;
}

.menu-text {
  font-size: 28rpx;
  color: #333;
  font-weight: 600;
  flex: 1;
}

.menu-value {
  font-size: 26rpx;
  color: #666;
  margin-right: 10rpx;
}

.menu-badge {
  padding: 8rpx 16rpx;
  background: rgba(111, 168, 255, 0.1);
  color: rgba(111, 168, 255, 0.8);
  border-radius: 20rpx;
  font-size: 22rpx;
  font-weight: 600;
}

.logout-section {
  padding: 30rpx;
}

.logout-btn {
  width: 100%;
  height: 100rpx;
  background: rgba(255, 59, 48, 0.8);
  border: none;
  border-radius: 32rpx;
  color: #fff;
  font-size: 32rpx;
  font-weight: 600;
}

.target-content, .time-content {
  padding: 20rpx 0;
}

.target-label, .time-label {
  display: block;
  font-size: 26rpx;
  color: #333;
  margin-bottom: 20rpx;
  text-align: center;
  font-weight: 600;
}

.target-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30rpx;
  margin-bottom: 20rpx;
}

.target-btn {
  width: 80rpx;
  height: 80rpx;
  padding: 0;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32rpx;
}

.target-value {
  font-size: 40rpx;
  font-weight: 800;
  color: rgba(111, 168, 255, 0.8);
  min-width: 120rpx;
  text-align: center;
}

.target-tip {
  display: block;
  font-size: 24rpx;
  color: #666;
  text-align: center;
}

.time-picker {
  padding: 25rpx;
  background: rgba(240, 248, 255, 0.7);
  border-radius: 20rpx;
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
  text-align: center;
  font-size: 32rpx;
}

/* 通用卡片样式 */
.common-card {
  background: rgba(240, 248, 255, 0.7);
  border-radius: 32rpx;
  backdrop-filter: blur(10rpx);
  -webkit-backdrop-filter: blur(10rpx);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
  border: none;
}

.card-hover {
  transition: all 0.3s ease;
}

.card-hover:active {
  transform: translateY(-4rpx);
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.12);
}
</style>