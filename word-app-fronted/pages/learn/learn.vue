<template>
  <view class="learn-page">
    <!-- 顶部导航 -->
    <view class="learn-header">
      <text class="header-title">学习</text>
      <text class="refresh-tip">下拉刷新更新数据</text>
    </view>

    <!-- 当前词书信息 -->
    <view class="current-book-section common-card" @click="navToWordBooks">
      <view class="book-category">{{ currentWordbook.category || 'CET-4' }}</view>
      <view class="book-header">
        <text class="book-title">{{ currentWordbook.name }}</text>
        <text class="book-edit">修改 ></text>
      </view>
      <view class="book-progress">
        <text class="progress-text">{{ learnedCount }} / {{ currentWordbook.wordCount }}</text>
      </view>
      <view class="book-days">
        <text class="days-text">剩余 {{ remainingDays }} 天</text>
      </view>
    </view>

    <!-- 今日计划 -->
    <view class="plan-section common-card">
      <view class="plan-header">
        <text class="plan-title">今日计划</text>
      </view>
      
      <view class="plan-stats">
        <view class="stat-column">
          <text class="stat-label">已新学</text>
          <text class="stat-value">{{ todayNewWords }}/{{ dailyTarget }}</text>
        </view>
        <view class="stat-column">
          <text class="stat-label">已复习</text>
          <text class="stat-value">{{ todayReviewWords }}/0</text>
        </view>
      </view>

      <view class="plan-actions">
        <button class="action-btn learn-btn" @click="startLearning">
          <text class="btn-text">学习</text>
        </button>
        <button class="action-btn review-btn" @click="startReview">
          <text class="btn-text">复习</text>
        </button>
        <button class="action-btn spelling-btn" @click="startSpelling">
          <text class="btn-text">单词拼写</text>
        </button>
        <button class="action-btn ai-btn" @click="startAI">
          <text class="btn-text">AI助手</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      currentWordbook: { 
        id: 'cet4', 
        name: 'CET-4', 
        wordCount: 4440, 
        description: '四级词汇大全',
        category: 'CET-4'
      },
      dailyTarget: 15,
      learnedCount: 0,
      todayNewWords: 0,
      todayReviewWords: 0,
      remainingDays: 296
    }
  },
  onLoad() {
    this.loadUserData()
    this.calculateProgress()
  },
  onShow() {
    this.loadUserData()
    this.calculateProgress()
    // 每次页面显示时重新加载数据，确保数据同步
    console.log('主界面显示，重新加载数据')
  },
  // 添加下拉刷新
  onPullDownRefresh() {
    this.loadUserData()
    this.calculateProgress()
    uni.stopPullDownRefresh()
    uni.showToast({
      title: '数据已更新',
      icon: 'success'
    })
  },
  methods: {
    loadUserData() {
      const settings = uni.getStorageSync('userSettings') || {}
      
      if (settings.currentWordbook) {
        this.currentWordbook = settings.currentWordbook
      }
      
      if (settings.dailyTarget) {
        this.dailyTarget = settings.dailyTarget
      }
      
      // 加载学习统计
      this.loadLearningStats()
    },
    
    // 加载学习统计
    loadLearningStats() {
      const learnedWords = uni.getStorageSync('learnedWords') || []
      const stats = uni.getStorageSync('learningStats') || {}
      const today = new Date().toDateString()
      
      // 总学习单词数（去重）
      const uniqueLearnedWords = learnedWords.filter((word, index, self) => 
        index === self.findIndex(w => w.id === word.id)
      )
      this.learnedCount = uniqueLearnedWords.length
      
      // 今日新学单词数
      if (stats[today]) {
        this.todayNewWords = stats[today].newWords || 0
      } else {
        // 如果没有今日统计，从learnedWords中计算
        this.todayNewWords = learnedWords.filter(word => {
          if (!word.learnedAt) return false
          try {
            const learnedDate = new Date(word.learnedAt).toDateString()
            return learnedDate === today
          } catch (error) {
            return false
          }
        }).length
      }
      
      // 今日复习单词数（暂时为0）
      this.todayReviewWords = 0
      
      console.log('学习统计:', {
        总学习数: this.learnedCount,
        今日新学: this.todayNewWords,
        今日复习: this.todayReviewWords
      })
    },
    
    calculateProgress() {
      const totalWords = this.currentWordbook.wordCount || 4440
      const remainingWords = totalWords - this.learnedCount
      this.remainingDays = Math.max(1, Math.ceil(remainingWords / this.dailyTarget))
    },
    
    startLearning() {
      if (this.learnedCount >= this.currentWordbook.wordCount) {
        uni.showToast({
          title: '恭喜！您已完成所有单词的学习',
          icon: 'success'
        })
        return
      }
      
      uni.navigateTo({
        url: `/pages/study-page/study-page?wordbook=${this.currentWordbook.id}&dailyTarget=${this.dailyTarget}`,
        events: {
          // 监听学习页面的数据更新
          updateLearningData: (data) => {
            console.log('接收到学习页面数据更新:', data)
            this.learnedCount = data.learnedCount
            this.todayNewWords = data.todayNewWords
            this.calculateProgress()
          }
        },
        success: (res) => {
          // 设置事件监听
          res.eventChannel.on('updateLearningData', (data) => {
            console.log('学习页面数据更新:', data)
            this.learnedCount = data.learnedCount
            this.todayNewWords = data.todayNewWords
            this.calculateProgress()
          })
        }
      })
    },
    
    // 单词拼写功能
    startSpelling() {
      if (this.learnedCount === 0) {
        uni.showToast({
          title: '请先学习一些单词',
          icon: 'none'
        })
        return
      }
      
      uni.navigateTo({
        url: `/pages/spelling-page/spelling-page?wordbook=${this.currentWordbook.id}`
      })
    },
    
    // AI助手功能
    startAI() {
      uni.navigateTo({
        url: '/pages/ai-chat/ai-chat'
      })
    },
    
    // 复习功能
    startReview() {
      if (this.learnedCount === 0) {
        uni.showToast({
          title: '暂无已学单词，请先学习新单词',
          icon: 'none'
        })
        return
      }
      
      uni.navigateTo({
        url: `/pages/review/review?wordbook=${this.currentWordbook.id}`
      })
    },
    
    navToWordBooks() {
      uni.navigateTo({
        url: '/pages/plan-edit/plan-edit'
      })
    }
  }
}
</script>

<style scoped>
.learn-page {
  padding: 30rpx;
  min-height: 100vh;
  background: #F5F5F5;
}

.learn-header {
  text-align: center;
  margin-bottom: 30rpx;
  position: relative;
}

.header-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
}

.refresh-tip {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 22rpx;
  color: #999;
}

.current-book-section {
  padding: 30rpx;
  margin-bottom: 30rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.book-category {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.book-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.book-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
}

.book-edit {
  font-size: 26rpx;
  color: #007AFF;
}

.book-progress {
  margin-bottom: 15rpx;
}

.progress-text {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 10rpx;
}

.days-text {
  font-size: 26rpx;
  color: #999;
}

.plan-section {
  padding: 30rpx;
  margin-bottom: 30rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.plan-header {
  margin-bottom: 25rpx;
}

.plan-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.plan-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30rpx;
  padding: 20rpx 0;
}

.stat-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.stat-label {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 10rpx;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
}

.plan-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  min-width: 45%;
  height: 100rpx;
  border: none;
  border-radius: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
}

.learn-btn {
  background: #007AFF;
  color: #fff;
}

.review-btn {
  background: #4CD964;
  color: #fff;
}

.spelling-btn {
  background: #FF9500;
  color: #fff;
}

.ai-btn {
  background: #AF52DE;
  color: #fff;
}

.btn-text {
  color: inherit;
  font-size: inherit;
  font-weight: inherit;
}

.common-card {
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}
</style>