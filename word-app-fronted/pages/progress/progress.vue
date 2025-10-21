<template>
  <view class="progress-page">
    <!-- 顶部导航 -->
    <view class="progress-header">
      <button class="settings-btn common-card card-hover" @click="goToSettings">
        <uni-icons type="gear" size="32" color="#ffffff" />
      </button>
      <text class="header-title">学习记录</text>
    </view>

    <!-- 用户信息卡片 -->
    <view class="user-card common-card" v-if="userInfo">
      <view class="user-info">
        <view class="avatar">
          <uni-icons type="person" size="48" color="#ffffff" />
        </view>
        <view class="user-details">
          <text class="username">{{ userInfo.username }}</text>
          <text class="user-email">{{ userInfo.email }}</text>
        </view>
      </view>
      <view class="streak-info">
        <text class="streak-count">{{ currentStreak }}天</text>
        <text class="streak-label">连续学习</text>
      </view>
    </view>

    <!-- 核心统计卡片 -->
    <view class="stats-cards">
      <!-- 今日学习 -->
      <view class="stat-card common-card card-hover">
        <view class="stat-title">今日学习</view>
        <view class="stat-value">{{ todayKnownCount }}/{{ targetCount }}</view>
        <view class="progress-container">
          <view class="progress-bar">
            <view 
              class="progress-fill" 
              :style="{ width: todayProgressPercent + '%' }"
            ></view>
          </view>
          <text class="progress-text">{{ todayProgressPercent }}%</text>
        </view>
        <view class="stat-desc">今日目标完成度</view>
      </view>

      <!-- 累计学习 -->
      <view class="stat-card common-card card-hover">
        <view class="stat-title">累计学习</view>
        <view class="stat-value">{{ totalLearnedCount }}</view>
        <uni-icons type="book" size="48" color="rgba(111, 168, 255, 0.8)" />
        <view class="stat-desc">累计掌握单词数</view>
      </view>

      <!-- 单词本 -->
      <view class="stat-card common-card card-hover">
        <view class="stat-title">单词本</view>
        <view class="stat-value">{{ wordBookLength }}</view>
        <uni-icons type="collection" size="48" color="rgba(111, 168, 255, 0.8)" />
        <view class="stat-desc">需要重点复习的单词</view>
      </view>
    </view>

    <!-- 学习日历 -->
    <view class="calendar-section common-card">
      <view class="section-title">学习日历</view>
      <view class="calendar">
        <view class="calendar-header">
          <text class="month-title">{{ currentMonth }}</text>
        </view>
        <view class="calendar-grid">
          <view class="weekdays">
            <text v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day" class="weekday">
              {{ day }}
            </text>
          </view>
          <view class="days">
            <view
              v-for="day in calendarDays"
              :key="day.date"
              class="day"
              :class="{
                'active': day.learned,
                'today': day.isToday,
                'empty': !day.date
              }"
            >
              <text class="day-number">{{ day.day }}</text>
              <view v-if="day.learned" class="day-dot"></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 今日记忆状态分布 -->
    <view class="memory-status common-card">
      <view class="section-title">今日记忆状态分布</view>
      <view class="status-chart">
        <view class="status-item">
          <view class="status-label">
            <view class="status-color known-color" />
            <text>已掌握</text>
          </view>
          <text class="status-value">{{ todayKnownCount }} ({{ knownRatio }}%)</text>
        </view>
        <view class="status-item">
          <view class="status-label">
            <view class="status-color unknown-color" />
            <text>未掌握</text>
          </view>
          <text class="status-value">{{ todayUnknownCount }} ({{ unknownRatio }}%)</text>
        </view>
      </view>
      <view class="status-bars">
        <view class="status-bar-container">
          <view class="status-bar known-bar" :style="{ width: knownRatio + '%' }" />
          <view class="status-bar unknown-bar" :style="{ width: unknownRatio + '%' }" />
        </view>
      </view>
    </view>

    <!-- 近7天趋势 -->
    <view class="learning-trend common-card">
      <view class="section-title">近7天学习趋势</view>
      <view class="trend-chart">
        <!-- 柱状图 -->
        <view class="chart-bars">
          <view
            v-for="(d, i) in last7DaysStats"
            :key="i"
            class="chart-bar-container"
          >
            <view class="chart-bar-value">{{ d.count }}</view>
            <view
              class="chart-bar"
              :style="{ height: (d.count / Math.max(1, maxDayCount)) * 120 + 'rpx' }"
            />
            <text class="chart-label">{{ d.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 快速操作 -->
    <view class="quick-actions common-card">
      <view class="section-title">快速操作</view>
      <view class="action-buttons">
        <button class="action-btn common-card card-hover" @click="goToWordBook">
          <uni-icons type="collection" size="32" color="#ffffff" />
          <text>单词本</text>
        </button>
        <button class="action-btn common-card card-hover" @click="goToSettings">
          <uni-icons type="gear" size="32" color="#ffffff" />
          <text>设置</text>
        </button>
        <button class="action-btn common-card card-hover" @click="exportData">
          <uni-icons type="upload" size="32" color="#ffffff" />
          <text>导出数据</text>
        </button>
      </view>
    </view>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  data() {
    return {
      maxDayCount: 1,
      currentMonth: '',
      calendarDays: [],
      userInfo: null,
      // 模拟数据
      mockData: {
        targetCount: 20, // 今日目标单词数
        totalLearnedCount: 856, // 累计学习单词数
        wordBookCount: 47, // 单词本数量
        todayKnownCount: 15, // 今日已掌握
        todayUnknownCount: 8, // 今日未掌握
        // 近7天学习数据
        last7DaysData: [12, 18, 15, 20, 16, 22, 15],
        // 学习日历数据（最近30天的学习情况）
        calendarData: [
          true, true, true, true, false, true, true,  // 第1周
          true, true, true, true, true, true, false,   // 第2周
          true, true, false, true, true, true, true,   // 第3周
          true, true, true, true, true, false, true,   // 第4周
          true, true, true, true, false, false, false  // 第5周（部分）
        ]
      }
    }
  },
  computed: {
    ...mapGetters([
      'dailyProgress',
      'learnedWords',
      'wordBook',
      'learningHistory',
      'userStats',
      'learningProgressPercent',
      'todayLearnedCount'
    ]),
    targetCount() {
      return this.mockData.targetCount
    },
    todayProgress() {
      return this.mockData.todayKnownCount
    },
    todayProgressPercent() {
      return Math.min(100, Math.round((this.todayProgress / this.targetCount) * 100))
    },
    totalLearnedCount() {
      return this.mockData.totalLearnedCount
    },
    todayKnownCount() {
      return this.mockData.todayKnownCount
    },
    todayUnknownCount() {
      return this.mockData.todayUnknownCount
    },
    wordBookLength() {
      return this.mockData.wordBookCount
    },
    knownRatio() {
      const total = this.todayKnownCount + this.todayUnknownCount
      if (!total) return 0
      return Math.round((this.todayKnownCount / total) * 100)
    },
    unknownRatio() {
      const total = this.todayKnownCount + this.todayUnknownCount
      if (!total) return 0
      return 100 - this.knownRatio
    },
    last7DaysStats() {
      const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const today = new Date()
      const stats = []
      
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today)
        d.setDate(d.getDate() - i)
        const dayIndex = d.getDay()
        
        stats.push({ 
          label: dayNames[dayIndex], 
          count: this.mockData.last7DaysData[6 - i] || 0,
          date: d.toDateString()
        })
      }
      
      this.maxDayCount = Math.max(1, ...this.mockData.last7DaysData)
      return stats
    },
    currentStreak() {
      // 计算连续学习天数 - 基于日历数据
      let streak = 0
      const today = new Date()
      const todayIndex = today.getDate() - 1
      
      // 从今天往前检查
      for (let i = todayIndex; i >= 0; i--) {
        if (this.mockData.calendarData[i]) {
          streak++
        } else {
          break
        }
      }
      return streak > 0 ? streak : 0
    }
  },
  onShow() {
    console.log('学习记录页面显示 - 加载数据')
    this.loadUserInfo()
    this.generateCalendar()
    console.log('学习记录页面数据加载完成')
  },
  methods: {
    ...mapActions(['loadUserData']),
    
    loadUserInfo() {
      // 模拟用户信息
      this.userInfo = {
        username: '英语学习者',
        email: 'learner@example.com'
      }
    },
    
    generateCalendar() {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth()
      
      // 设置当前月份显示
      this.currentMonth = `${year}年${month + 1}月`
      
      // 获取当月第一天和最后一天
      const firstDay = new Date(year, month, 1)
      const lastDay = new Date(year, month + 1, 0)
      const today = new Date()
      
      // 生成日历数据
      const days = []
      const startDay = firstDay.getDay() // 0 = 周日
      const totalDays = lastDay.getDate()
      
      // 添加空白日期
      for (let i = 0; i < startDay; i++) {
        days.push({ date: '', day: '', learned: false, isToday: false })
      }
      
      // 添加当月日期
      for (let i = 1; i <= totalDays; i++) {
        const date = new Date(year, month, i)
        const dateStr = date.toDateString()
        const dayIndex = i - 1
        
        // 使用模拟数据中的学习记录
        const learned = this.mockData.calendarData[dayIndex] || false
        const isToday = dateStr === today.toDateString()
        
        days.push({
          date: dateStr,
          day: i,
          learned,
          isToday
        })
      }
      
      this.calendarDays = days
    },
    
    goToSettings() {
      uni.navigateTo({
        url: '/pages/settings/settings'
      })
    },
    
    goToWordBook() {
      uni.navigateTo({
        url: '/pages/word-book/word-book'
      })
    },
    
    exportData() {
      uni.showModal({
        title: '导出数据',
        content: '即将导出你的学习数据',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({
              title: '数据导出功能开发中',
              icon: 'none'
            })
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.progress-page {
  padding: 30rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
}

.progress-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 30rpx;
  position: relative;
}

.settings-btn {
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

.user-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.username {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 5rpx;
}

.user-email {
  font-size: 24rpx;
  color: #666;
}

.streak-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.streak-count {
  font-size: 32rpx;
  font-weight: 800;
  color: rgba(111, 168, 255, 0.8);
}

.streak-label {
  font-size: 24rpx;
  color: #666;
}

.stats-cards {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.stat-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30rpx 20rpx;
  gap: 20rpx;
}

.stat-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #555;
}

.stat-value {
  font-size: 40rpx;
  font-weight: 800;
  color: #333;
}

.stat-desc {
  font-size: 24rpx;
  color: #666;
  text-align: center;
}

.calendar-section {
  margin-bottom: 30rpx;
  padding: 30rpx;
}

.calendar-header {
  text-align: center;
  margin-bottom: 20rpx;
}

.month-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.calendar-grid {
  display: flex;
  flex-direction: column;
}

.weekdays {
  display: flex;
  margin-bottom: 10rpx;
}

.weekday {
  flex: 1;
  text-align: center;
  font-size: 24rpx;
  color: #666;
  padding: 10rpx 0;
}

.days {
  display: flex;
  flex-wrap: wrap;
}

.day {
  width: calc(100% / 7);
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.day.empty {
  visibility: hidden;
}

.day.active .day-number {
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
}

.day.today .day-number {
  background: rgba(111, 168, 255, 0.8);
  color: white;
  border-radius: 50%;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.day-number {
  font-size: 24rpx;
  color: #333;
}

.day-dot {
  width: 8rpx;
  height: 8rpx;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  margin-top: 2rpx;
}

.memory-status, .learning-trend {
  margin-bottom: 30rpx;
  padding: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  margin-bottom: 25rpx;
  color: #333;
}

.status-chart {
  margin-bottom: 20rpx;
}

.status-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15rpx;
  font-size: 26rpx;
}

.status-label {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.status-color {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
}

.known-color {
  background-color: rgba(111, 168, 255, 0.8);
}

.unknown-color {
  background-color: rgba(255, 77, 79, 0.8);
}

.status-value {
  color: #555;
  font-weight: 600;
}

.status-bar-container {
  width: 100%;
  height: 20rpx;
  background-color: rgba(225, 240, 255, 0.7);
  border-radius: 10rpx;
  display: flex;
  overflow: hidden;
}

.status-bar {
  height: 100%;
}

.known-bar {
  background-color: rgba(111, 168, 255, 0.8);
}

.unknown-bar {
  background-color: rgba(255, 77, 79, 0.8);
}

.trend-chart {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  height: 300rpx;
  justify-content: flex-end;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  gap: 15rpx;
  height: 250rpx;
  width: 100%;
  justify-content: space-between;
}

.chart-bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
  position: relative;
}

.chart-bar-value {
  font-size: 24rpx;
  color: #555;
  font-weight: 600;
  margin-bottom: 5rpx;
}

.chart-bar {
  flex: 1;
  background-color: rgba(111, 168, 255, 0.8);
  border-radius: 5rpx 5rpx 0 0;
  min-width: 30rpx;
  width: 80%;
  max-height: 80%;
  min-height: 0;
}

.chart-bar-empty {
  width: 80%;
  height: 0;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  width: 100%;
  font-size: 24rpx;
  color: #666;
}

.quick-actions {
  padding: 30rpx;
}

.action-buttons {
  display: flex;
  justify-content: space-around;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 25rpx 15rpx;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 20rpx;
  color: #fff;
  font-size: 24rpx;
}

/* 通用卡片样式 - 淡蓝色半透明磨砂质感，无边框 */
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

.progress-container {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 15rpx;
}

.progress-bar {
  flex: 1;
  height: 16rpx;
  background: rgba(225, 240, 255, 0.7);
  border-radius: 8rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 8rpx;
  transition: width 0.5s ease;
}

.progress-text {
  font-size: 24rpx;
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
  min-width: 60rpx;
}

/* 改进的趋势图样式 */
.trend-chart {
  padding: 20rpx 0;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 200rpx;
  padding: 0 10rpx;
}

.chart-bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
}

.chart-bar-value {
  font-size: 22rpx;
  color: #555;
  font-weight: 600;
  margin-bottom: 10rpx;
}

.chart-bar {
  width: 40rpx;
  background: linear-gradient(to top, rgba(111, 168, 255, 0.8), rgba(111, 168, 255, 0.5));
  border-radius: 8rpx 8rpx 0 0;
  min-height: 10rpx;
  transition: height 0.5s ease;
}

.chart-label {
  font-size: 22rpx;
  color: #666;
  margin-top: 10rpx;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .stats-cards {
    flex-direction: column;
  }
  
  .stat-card {
    margin-bottom: 20rpx;
  }
}

</style>