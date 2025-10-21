<template>
  <view class="review-page">
    <!-- 顶部导航 -->
    <view class="review-header">
      <button class="back-btn common-card card-hover" @click="goToHome">
        <uni-icons type="arrow-left" size="32" color="#ffffff"></uni-icons>
      </button>
      <text class="header-title">单词复习</text>
    </view>

    <!-- 进度条 -->
    <view class="review-progress common-card">
      <view class="progress-info">
        <text>复习进度</text>
        <text class="progress-count">{{ currentIndex + 1 }}/{{ reviewWords.length }}</text>
      </view>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: `${((currentIndex + 1) / reviewWords.length) * 100}%` }"></view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state common-card" v-if="reviewWords.length === 0">
      <view class="empty-icon"><uni-icons type="book-open" size="80" color="#ccc"></uni-icons></view>
      <text class="empty-text" v-if="learnedWords.length > 0">恭喜！所有单词都已掌握</text>
      <text class="empty-text" v-else>今天还没有学习单词哦~</text>
      <text class="empty-subtext">完成学习后才能进行复习</text>
      <button class="common-btn start-learn-btn common-card card-hover" @click="goToLearn">
        <uni-icons type="book" size="28" color="#ffffff"></uni-icons>
        <text>去学习</text>
      </button>
    </view>

    <!-- 复习内容 -->
    <view class="review-content" v-else-if="!isCompleted">
      <view class="word-section common-card">
        <view class="review-word">
          <text class="word-text">{{ currentWord.word }}</text>
          <button class="sound-btn common-card card-hover" @click="handlePronounce">
            <uni-icons type="sound" size="32" color="#ffffff"></uni-icons>
          </button>
        </view>
        <view v-if="showMeaning" class="meaning-box common-card">
          <text class="meaning-text">{{ currentWord.meaning?.[0] || '' }}</text>
        </view>
      </view>

      <!-- 按钮区域 -->
      <view class="btn-bar">
        <!-- 三按钮阶段 -->
        <view class="stage-btns" v-if="!showMeaning">
          <view class="text-btn green common-card card-hover" @click="handleStage('know')">
            <text class="btn-text">认识</text>
            <view class="underline green-underline"></view>
          </view>
          <view class="text-btn yellow common-card card-hover" @click="handleStage('fuzzy')">
            <text class="btn-text">模糊</text>
            <view class="underline yellow-underline"></view>
          </view>
          <view class="text-btn red common-card card-hover" @click="handleStage('forget')">
            <text class="btn-text">忘记了</text>
            <view class="underline red-underline"></view>
          </view>
        </view>

        <!-- 结果按钮阶段 -->
        <view class="result-btns" v-else>
          <view class="text-btn green common-card card-hover" @click="nextWord">
            <text class="btn-text">{{ currentIndex >= reviewWords.length - 1 ? '完成复习' : '下一词' }}</text>
            <view class="underline green-underline"></view>
          </view>
          <view v-if="stage !== 'forget'" class="text-btn red common-card card-hover" @click="handleWrong">
            <text class="btn-text">记错了</text>
            <view class="underline red-underline"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 完成页 -->
    <view class="completed-section common-card" v-else-if="isCompleted">
      <view class="completed-icon">
        <view class="icon-circle common-card card-hover"><uni-icons type="star" size="60" color="#ffffff"></uni-icons></view>
      </view>
      <view class="completed-title">复习完成！</view>
      <view class="completed-stats">
        <view class="stat-item"><text class="stat-number">{{ totalReviewed }}</text><text class="stat-label">复习单词</text></view>
        <view class="stat-item"><text class="stat-number">{{ accuracy }}%</text><text class="stat-label">正确率</text></view>
      </view>
      <view class="completed-buttons">
        <button class="common-btn retry-btn common-card card-hover" @click="restartReview">
          <uni-icons type="refresh" size="28" color="#ffffff"></uni-icons>
          <text>再次复习</text>
        </button>
        <button class="common-btn home-btn common-card card-hover" @click="goToHome">
          <text>返回首页</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'
import { pronounceWord } from '../../common/utils/speech.js'

export default {
  data() {
    return {
      currentIndex: 0,
      isCompleted: false,
      correctCount: 0,
      showMeaning: false,
      stage: '', // 'know' | 'fuzzy' | 'forget'
      sessionMasteredWords: [], // 本次会话中已掌握的单词
      totalReviewed: 0 // 总共复习的单词数
    }
  },
  computed: {
    ...mapGetters(['learnedWords', 'wordBook', 'reviewWords', 'masteredWords']),
    currentWord() { return this.reviewWords[this.currentIndex] || {} },
    accuracy() { return this.totalReviewed ? Math.round((this.correctCount / this.totalReviewed) * 100) : 0 }
  },
  onShow() {
    this.initReview()
  },
  onHide() {
    // 退出复习界面时，保存已掌握的单词
    this.saveMasteredWords()
  },
  onUnload() {
    // 页面卸载时，保存已掌握的单词
    this.saveMasteredWords()
  },
  methods: {
    ...mapActions(['loadUserData', 'addToWordBook', 'updateMasteredWords', 'clearMasteredWords']),
    
    initReview() {
      this.currentIndex = 0
      this.correctCount = 0
      this.isCompleted = false
      this.showMeaning = false
      this.stage = ''
      this.sessionMasteredWords = []
      this.totalReviewed = 0
    },

    async pushToWordBook(word) {
      const inBook = this.wordBook.some(w => w.word === word.word)
      if (!inBook) {
        await this.addToWordBook({
          ...word,
          level: this.$store.state.currentCategory
        })
        // 重新加载数据确保同步
        await this.loadUserData()
      }
    },

    handlePronounce() {
      if (this.currentWord.word) pronounceWord(this.currentWord.word)
    },

    async handleStage(type) {
      this.stage = type
      this.showMeaning = true
      this.totalReviewed++
      
      if (type === 'forget') {
        // 忘记了：加入单词本
        await this.pushToWordBook(this.currentWord)
      } else {
        // 认识/模糊：记录为已掌握
        this.sessionMasteredWords.push(this.currentWord)
        this.correctCount++
      }
    },

    async handleWrong() {
      // 记错了：扣回正确数 & 从已掌握移除 & 加入单词本
      this.correctCount = Math.max(0, this.correctCount - 1)
      
      // 从本次会话已掌握列表中移除
      const index = this.sessionMasteredWords.findIndex(w => w.word === this.currentWord.word)
      if (index !== -1) {
        this.sessionMasteredWords.splice(index, 1)
      }
      
      // 添加到单词本
      await this.pushToWordBook(this.currentWord)
      this.nextWord()
    },

    nextWord() {
      if (this.currentIndex >= this.reviewWords.length - 1) {
        this.isCompleted = true
        // 完成复习时保存已掌握的单词
        this.saveMasteredWords()
      } else {
        this.currentIndex++
        this.showMeaning = false
        this.stage = ''
      }
    },

    // 保存已掌握的单词到 Vuex
    async saveMasteredWords() {
      if (this.sessionMasteredWords.length > 0) {
        await this.updateMasteredWords(this.sessionMasteredWords)
      }
    },

    async restartReview() {
      // 清除已掌握单词，重新开始复习
      await this.clearMasteredWords()
      this.initReview()
    },

    goToLearn() {
      uni.navigateTo({ url: '/pages/learn/learn' })
    },

    goToHome() {
      // 先保存已掌握的单词，再返回首页
      this.saveMasteredWords().then(() => {
        uni.switchTab({ url: '/pages/home/home' })
      })
    }
  }
}
</script>

<style scoped>
/* 淡蓝色渐变背景 */
.review-page {
  padding: 30rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
  display: flex;
  flex-direction: column;
}

/* 限制最大宽度，适应移动端 */
@media (min-width: 768px) {
  .review-page {
    max-width: 850rpx;
    margin: 0 auto;
  }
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

.review-header {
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

.review-progress {
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #555;
}

.progress-count {
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
}

.progress-bar {
  height: 12rpx;
  background: rgba(225, 240, 255, 0.7);
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 6rpx;
  transition: width .3s ease;
}

.empty-state {
  padding: 80rpx 40rpx;
  text-align: center;
}

.empty-icon {
  margin-bottom: 30rpx;
}

.empty-text {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #555;
  margin-bottom: 15rpx;
}

.empty-subtext {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 50rpx;
}

.start-learn-btn {
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
  height: 90rpx;
  border: none;
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.review-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.word-section {
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
}

.review-word {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.word-text {
  font-size: 48rpx;
  font-weight: 800;
  color: #333;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

.sound-btn {
  width: 80rpx;
  height: 80rpx;
  padding: 0;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.meaning-box {
  margin-top: 30rpx;
  padding: 25rpx;
  background: rgba(111, 168, 255, 0.1);
  border-radius: 16rpx;
}

.meaning-text {
  font-size: 32rpx;
  color: #555;
  font-weight: 600;
  text-align: center;
}

.btn-bar {
  margin-top: auto;
  padding-bottom: 40rpx;
}

.stage-btns,
.result-btns {
  display: flex;
  gap: 20rpx;
}

.text-btn {
  flex: 1;
  height: 100rpx;
  border-radius: 32rpx;
  font-size: 32rpx;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  background: rgba(111, 168, 255, 0.8);
  color: #ffffff;
  position: relative;
  transition: all .3s ease;
  padding: 0;
}

.btn-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}

.underline {
  width: 40rpx;
  height: 4rpx;
  border-radius: 2rpx;
}

.green-underline {
  background: rgba(82, 196, 26, 0.8);
}

.yellow-underline {
  background: rgba(250, 173, 20, 0.8);
}

.red-underline {
  background: rgba(255, 77, 79, 0.8);
}

.completed-section {
  padding: 60rpx 40rpx;
  text-align: center;
}

.completed-icon {
  margin-bottom: 40rpx;
}

.icon-circle {
  width: 120rpx;
  height: 120rpx;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.completed-title {
  font-size: 36rpx;
  font-weight: 800;
  margin-bottom: 50rpx;
  color: #333;
  line-height: 1.4;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

.completed-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 60rpx;
  padding: 0 20rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.stat-number {
  font-size: 40rpx;
  font-weight: 800;
  color: rgba(111, 168, 255, 0.8);
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.completed-buttons {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.retry-btn {
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
  height: 90rpx;
  border: none;
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.home-btn {
  background: rgba(240, 248, 255, 0.7);
  color: rgba(111, 168, 255, 0.8);
  height: 90rpx;
  border: none;
  border-radius: 32rpx;
  font-size: 30rpx;
  font-weight: 600;
}

/* 针对 UniApp Button 组件的特殊处理 */
button {
  border: none;
  border-radius: 0;
  background: transparent;
  padding: 0;
  margin: 0;
}

button::after {
  border: none;
}

/* 重置按钮的默认样式 */
button {
  position: relative;
  display: block;
  margin-left: auto;
  margin-right: auto;
  padding-left: 14px;
  padding-right: 14px;
  box-sizing: border-box;
  font-size: 18px;
  text-align: center;
  text-decoration: none;
  line-height: 2.55555556;
  border-radius: 5px;
  -webkit-tap-highlight-color: transparent;
  overflow: hidden;
  color: #000000;
  background-color: transparent;
}

button::after {
  content: " ";
  width: 200%;
  height: 200%;
  position: absolute;
  top: 0;
  left: 0;
  border: none;
  transform: scale(0.5);
  transform-origin: 0 0;
  box-sizing: border-box;
  border-radius: 10px;
}
</style>