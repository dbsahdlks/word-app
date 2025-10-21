<template>
  <view class="plan-edit-page">
    <!-- 顶部导航 -->
    <view class="page-header">
      <view class="header-left">
        <button class="back-btn" @click="goBack">
          <uni-icons type="arrowleft" size="24" color="#333" />
        </button>
      </view>
      <text class="header-title">修改计划</text>
      <view class="header-right">
        <text class="header-subtitle" @click="showBookSelector">更换词书</text>
      </view>
    </view>

    <!-- 当前词书信息 -->
    <view class="current-book-section">
      <view class="book-category">{{ currentWordbook.category }}</view>
      <view class="book-info">
        <text class="book-name">{{ currentWordbook.name }}</text>
        <text class="reset-btn" @click="resetPlan">○重置</text>
      </view>
      <view class="book-details">
        <text class="book-plan">每日 {{ dailyTarget }} 词，剩余 {{ remainingDays }} 天</text>
      </view>
      <view class="learning-progress">
        <view class="progress-item">
          <text class="progress-dot">●</text>
          <text class="progress-text">已学 {{ learnedCount }}</text>
        </view>
        <text class="total-words">{{ currentWordbook.wordCount }}词</text>
      </view>
    </view>

    <!-- 完成日期 -->
    <view class="completion-section">
      <text class="completion-title">完成日期：</text>
      <text class="completion-date">{{ completionDate }}</text>
      <text class="completion-time">预计每天{{ studyTime }}分钟</text>
    </view>

    <!-- 每日单词数和完成天数选择 -->
    <view class="target-section">
      <view class="section-header">
        <text class="section-title">每天背单词</text>
        <text class="section-title">完成天数</text>
      </view>
      
      <view class="picker-container">
        <!-- 每日单词数选择器 -->
        <view class="picker-column">
          <picker 
            class="target-picker" 
            mode="selector" 
            :range="dailyTargetOptions" 
            :value="dailyTargetIndex" 
            @change="onDailyTargetChange"
          >
            <view class="picker-item">{{ dailyTarget }}个</view>
          </picker>
        </view>
        
        <!-- 完成天数选择器 -->
        <view class="picker-column">
          <picker 
            class="days-picker" 
            mode="selector" 
            :range="remainingDaysOptions" 
            :value="remainingDaysIndex" 
            @change="onRemainingDaysChange"
          >
            <view class="picker-item">{{ remainingDays }}天</view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 保存按钮 -->
    <view class="action-section">
      <button class="save-btn" @click="savePlan">保存计划</button>
    </view>

    <!-- 词书选择弹窗 -->
    <view class="book-selector-modal" v-if="showBookModal">
      <view class="modal-mask" @click="hideBookSelector"></view>
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">选择词书</text>
          <button class="close-btn" @click="hideBookSelector">
            <uni-icons type="close" size="20" color="#999" />
          </button>
        </view>
        <view class="book-list">
          <view 
            class="book-item" 
            v-for="book in wordbooks" 
            :key="book.id"
            :class="{active: currentWordbook.id === book.id}"
            @click="selectBook(book)"
          >
            <view class="book-item-left">
              <text class="book-item-category">{{ book.category }}</text>
              <text class="book-item-name">{{ book.name }}</text>
              <text class="book-item-count">{{ book.wordCount }}词</text>
            </view>
            <view class="book-item-right">
              <text class="check-icon" v-if="currentWordbook.id === book.id">✓</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      currentWordbook: {
        id: 'highschool',
        category: '高考',
        name: '高考词汇',
        wordCount: 4135
      },
      wordbooks: [
        {
          id: 'highschool',
          category: '高考',
          name: '高考词汇',
          wordCount: 4135
        },
        {
          id: 'cet4',
          category: 'CET-4',
          name: '四级词汇大全',
          wordCount: 4440
        },
        {
          id: 'cet6',
          category: 'CET-6',
          name: '六级词汇大全',
          wordCount: 5500
        },
        {
          id: 'postgraduate',
          category: '考研',
          name: '考研词汇大全',
          wordCount: 6000
        }
      ],
      dailyTarget: 10,
      dailyTargetIndex: 1, // 默认选中10个的索引
      learnedCount: 0,
      remainingDays: 414,
      remainingDaysIndex: 0,
      studyTime: 5,
      showBookModal: false,
      // 每日单词数选项：从5到100，每次增加5
      dailyTargetOptions: [],
      // 完成天数选项：根据词汇量和每日单词数计算得出
      remainingDaysOptions: []
    }
  },
  computed: {
    completionDate() {
      // 计算完成日期
      const today = new Date()
      const completion = new Date(today)
      completion.setDate(today.getDate() + this.remainingDays)
      return `${completion.getFullYear()}年${completion.getMonth() + 1}月${completion.getDate()}日`
    }
  },
  onLoad() {
    this.initOptions()
    this.loadUserData()
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    
    showBookSelector() {
      this.showBookModal = true
    },
    
    hideBookSelector() {
      this.showBookModal = false
    },
    
    selectBook(book) {
      this.currentWordbook = {...book}
      
      // 从本地存储加载该词书的学习进度
      const learnedWords = uni.getStorageSync(`learnedWords_${book.id}`) || []
      this.learnedCount = learnedWords.length
      
      // 重新计算剩余天数
      this.calculateRemainingDays()
      
      // 更新完成天数选项
      this.updateRemainingDaysOptions()
      
      this.hideBookSelector()
    },
    
    initOptions() {
      // 初始化每日单词数选项：5, 10, 15, ..., 100
      for (let i = 5; i <= 100; i += 5) {
        this.dailyTargetOptions.push(`${i}个`)
      }
      
      // 初始化完成天数选项
      this.updateRemainingDaysOptions()
    },
    
    updateRemainingDaysOptions() {
      // 根据词汇量和每日单词数计算可能的完成天数
      const totalWords = this.currentWordbook.wordCount
      const minDays = Math.ceil(totalWords / 100) // 每天100个单词时的最少天数
      const maxDays = Math.ceil(totalWords / 5)   // 每天5个单词时的最多天数
      
      this.remainingDaysOptions = []
      for (let i = minDays; i <= maxDays; i++) {
        this.remainingDaysOptions.push(`${i}天`)
      }
      
      // 更新当前完成天数索引
      this.remainingDaysIndex = this.remainingDays - minDays
    },
    
    loadUserData() {
      // 从本地存储加载用户设置
      const settings = uni.getStorageSync('userSettings') || {}
      this.currentWordbook = settings.currentWordbook || this.currentWordbook
      this.dailyTarget = settings.dailyTarget || this.dailyTarget
      
      // 计算每日单词数索引
      this.dailyTargetIndex = (this.dailyTarget / 5) - 1
      
      // 加载当前词书的学习记录
      const learnedWords = uni.getStorageSync(`learnedWords_${this.currentWordbook.id}`) || []
      this.learnedCount = learnedWords.length
      
      // 计算剩余天数
      this.calculateRemainingDays()
    },
    
    calculateRemainingDays() {
      const totalWords = this.currentWordbook.wordCount
      const remainingWords = totalWords - this.learnedCount
      this.remainingDays = Math.ceil(remainingWords / this.dailyTarget)
      
      // 更新完成天数选项
      this.updateRemainingDaysOptions()
    },
    
    onDailyTargetChange(e) {
      const index = parseInt(e.detail.value)
      this.dailyTargetIndex = index
      this.dailyTarget = (index + 1) * 5
      
      // 根据新的每日单词数重新计算剩余天数
      this.calculateRemainingDays()
    },
    
    onRemainingDaysChange(e) {
      const index = parseInt(e.detail.value)
      this.remainingDaysIndex = index
      
      // 计算最小天数
      const totalWords = this.currentWordbook.wordCount
      const minDays = Math.ceil(totalWords / 100)
      
      this.remainingDays = minDays + index
      
      // 根据新的完成天数计算每日单词数
      const remainingWords = totalWords - this.learnedCount
      this.dailyTarget = Math.ceil(remainingWords / this.remainingDays)
      
      // 调整每日单词数为5的倍数
      this.dailyTarget = Math.ceil(this.dailyTarget / 5) * 5
      
      // 确保每日单词数在5-100之间
      if (this.dailyTarget < 5) this.dailyTarget = 5
      if (this.dailyTarget > 100) this.dailyTarget = 100
      
      // 更新每日单词数索引
      this.dailyTargetIndex = (this.dailyTarget / 5) - 1
    },
    
    resetPlan() {
      // 重置计划到默认值
      this.dailyTarget = 10
      this.dailyTargetIndex = 1
      this.calculateRemainingDays()
      
      uni.showToast({
        title: '计划已重置',
        icon: 'success'
      })
    },
    
    savePlan() {
      // 保存计划设置
      const settings = uni.getStorageSync('userSettings') || {}
      settings.currentWordbook = this.currentWordbook
      settings.dailyTarget = this.dailyTarget
      uni.setStorageSync('userSettings', settings)
      
      uni.showToast({
        title: '计划已保存',
        icon: 'success'
      })
      
      // 返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  }
}
</script>

<style scoped>
.plan-edit-page {
  padding: 0;
  min-height: 100vh;
  background: #F5F5F5;
}

/* 顶部导航 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  background: #FFFFFF;
  border-bottom: 1rpx solid #E0E0E0;
}

.header-left, .header-right {
  width: 120rpx;
}

.back-btn {
  background: none;
  border: none;
  padding: 10rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.header-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
}

.header-subtitle {
  font-size: 26rpx;
  color: #007AFF;
}

/* 当前词书区域 */
.current-book-section {
  padding: 30rpx;
  margin: 20rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.book-category {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 15rpx;
}

.book-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.book-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
}

.reset-btn {
  font-size: 26rpx;
  color: #007AFF;
}

.book-details {
  margin-bottom: 20rpx;
}

.book-plan {
  font-size: 28rpx;
  color: #666;
}

.learning-progress {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.progress-dot {
  font-size: 24rpx;
  color: #4CD964;
}

.progress-text {
  font-size: 28rpx;
  color: #333;
}

.total-words {
  font-size: 26rpx;
  color: #666;
}

/* 完成日期区域 */
.completion-section {
  padding: 30rpx;
  margin: 20rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.completion-title {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.completion-date {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 5rpx;
}

.completion-time {
  font-size: 26rpx;
  color: #666;
}

/* 每日单词数和完成天数选择 */
.target-section {
  padding: 30rpx;
  margin: 20rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.picker-container {
  display: flex;
  justify-content: space-between;
}

.picker-column {
  flex: 1;
  display: flex;
  justify-content: center;
}

.target-picker, .days-picker {
  width: 200rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F8F8F8;
  border-radius: 12rpx;
}

.picker-item {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

/* 保存按钮 */
.action-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 30rpx;
  background: #FFFFFF;
  border-top: 1rpx solid #E0E0E0;
}

.save-btn {
  width: 100%;
  height: 100rpx;
  background: #007AFF;
  color: #FFFFFF;
  border: none;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: 600;
}

/* 词书选择弹窗 */
.book-selector-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 999;
}

.modal-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
}

.modal-content {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background: #FFFFFF;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  padding: 40rpx 30rpx;
  box-sizing: border-box;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.modal-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  padding: 10rpx;
}

.book-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.book-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  background: #F8F8F8;
  border-radius: 12rpx;
}

.book-item.active {
  background: #E6F2FF;
  border: 1rpx solid #007AFF;
}

.book-item-left {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.book-item-category {
  font-size: 24rpx;
  color: #666;
}

.book-item-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.book-item-count {
  font-size: 24rpx;
  color: #999;
}

.book-item-right {
  display: flex;
  align-items: center;
}

.check-icon {
  font-size: 32rpx;
  color: #007AFF;
}
</style>