<template>
  <view class="spelling-page">
    <!-- 顶部导航 -->
    <view class="spelling-header">
      <view class="back-btn common-card card-hover" @click="goToHome">
        <uni-icons type="arrow-left" size="32" color="#ffffff"></uni-icons>
      </view>
      <text class="header-title">单词拼写</text>
    </view>

    <!-- 空状态区域 -->
    <view class="empty-state common-card" v-if="totalCount === 0">
      <uni-icons type="edit" size="60" color="#ccc"></uni-icons>
      <text class="empty-text">今天还没有学习单词哦~</text>
      <text class="empty-subtext">完成学习后才能进行拼写测试</text>
      <view class="custom-btn start-learn-btn common-card card-hover" @click="goToLearn">
        去学习
      </view>
    </view>

    <!-- 测试内容区 -->
    <view class="spelling-content" v-else-if="!isCompleted">
      <!-- 词义展示 -->
      <view class="word-meaning common-card">
        <text class="meaning-label">词义：</text>
        <view class="meaning-content">
          <view
            class="meaning-item"
            v-for="(item, index) in currentWord.meaning"
            :key="index"
          >
            <text class="part-of-speech">{{ item.part }} </text>
            <text class="definition">{{ item.def }}</text>
          </view>
        </view>
      </view>

      <!-- 拼写输入区 -->
      <view class="input-area">
        <input
          type="text"
          v-model="userInput"
          placeholder="请输入单词..."
          class="common-input common-card"
          @input="handleInput"
          :disabled="isAnswered"
        />
        <!-- 发音按钮 -->
        <view class="sound-btn common-card card-hover" @click="handlePronounce" :class="{disabled: isAnswered}">
          <uni-icons type="sound" size="28" color="#ffffff"></uni-icons>
        </view>
      </view>

      <!-- 反馈信息 -->
      <view class="feedback common-card" v-if="isAnswered">
        <view class="correct-feedback" v-if="isCorrect">
          <uni-icons type="checkmark" size="32" color="#52c41a"></uni-icons>
          <text>拼写正确！</text>
        </view>
        <view class="incorrect-feedback" v-else>
          <uni-icons type="close" size="32" color="#ff4d4f"></uni-icons>
          <text>拼写错误</text>
        </view>
        <!-- 正确答案（错误时显示） -->
        <view class="correct-answer" v-if="!isCorrect">
          <text>正确答案：{{ currentWord.word }}</text>
        </view>
      </view>

      <!-- 操作按钮：错误时显示"重新拼写" -->
      <view class="action-buttons">
        <view
          v-if="!isAnswered && userInput.trim() !== ''"
          class="custom-btn check-btn common-card card-hover"
          @click="checkAnswer"
        >
          检查
        </view>

        <!-- 答对 -->
        <view
          v-if="isAnswered && isCorrect"
          class="custom-btn next-btn common-card card-hover"
          @click="nextWord"
        >
          下一个
        </view>

        <!-- 答错：重新拼写 -->
        <view
          v-if="isAnswered && !isCorrect"
          class="custom-btn retry-btn common-card card-hover"
          @click="retryWord"
        >
          重新拼写
        </view>
      </view>
    </view>

    <!-- 测试完成页面 -->
    <view class="completed-section common-card" v-else-if="isCompleted">
      <view class="completed-icon">
        <view class="icon-circle common-card card-hover"><uni-icons type="trophy" size="60" color="#ffffff"></uni-icons></view>
      </view>
      <view class="completed-title">拼写测试完成！</view>
      <view class="completed-stats">
        <view class="stat-item"><text class="stat-number">{{ totalCount }}</text><text class="stat-label">总测试单词</text></view>
        <view class="stat-item"><text class="stat-number">{{ accuracy }}%</text><text class="stat-label">正确率</text></view>
      </view>
      <view class="completed-buttons">
        <view class="custom-btn retry-btn common-card card-hover" @click="restartTest">
          再次测试
        </view>
        <view class="custom-btn home-btn common-card card-hover" @click="goToHome">
          返回首页
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapState } from 'vuex'
import { pronounceWord } from '../../common/utils/speech.js'

export default {
  data() {
    return {
      currentIndex: 0,
      testWords: [],
      userInput: '',
      isAnswered: false,
      isCorrect: false,
      isCompleted: false,
      correctCount: 0
    }
  },
  computed: {
    ...mapState(['userData']),
    learnedWords() { return this.userData?.learnedWords || [] },
    totalCount() { return this.testWords.length },
    currentWord() { return this.testWords[this.currentIndex] || { meaning: [] } },
    accuracy() { return this.totalCount === 0 ? 0 : Math.round((this.correctCount / this.totalCount) * 100) }
  },
  onLoad() {
    this.testWords = [...this.learnedWords]
    if (this.testWords.length > 0) this.shuffleTestWords()
  },
  methods: {
    shuffleTestWords() {
      for (let i = this.testWords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[this.testWords[i], this.testWords[j]] = [this.testWords[j], this.testWords[i]]
      }
    },
    handleInput(e) {
      this.userInput = e.detail.value.toLowerCase()
    },
    handlePronounce() {
      if (this.currentWord.word && !this.isAnswered) pronounceWord(this.currentWord.word)
    },
    checkAnswer() {
      const userAnswer = this.userInput.trim().toLowerCase()
      const correctAnswer = this.currentWord.word.toLowerCase()
      this.isAnswered = true
      this.isCorrect = userAnswer === correctAnswer
      if (this.isCorrect) this.correctCount++
    },
    nextWord() {
      if (this.currentIndex >= this.testWords.length - 1) {
        this.isCompleted = true
      } else {
        this.currentIndex++
        this.userInput = ''
        this.isAnswered = false
        this.isCorrect = false
      }
    },
    retryWord() {
      this.userInput = ''
      this.isAnswered = false
      this.isCorrect = false
    },
    restartTest() {
      this.currentIndex = 0
      this.userInput = ''
      this.isAnswered = false
      this.isCorrect = false
      this.isCompleted = false
      this.correctCount = 0
      this.shuffleTestWords()
    },
    goToLearn() {
      uni.navigateTo({ url: '/pages/learn/learn' })
    },
    goToHome() {
      uni.switchTab({ url: '/pages/home/home' })
    }
  }
}
</script>

<style scoped>
/* 淡蓝色渐变背景 */
.spelling-page {
  padding: 30rpx;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
}

/* 限制最大宽度，适应移动端 */
@media (min-width: 768px) {
  .spelling-page {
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

/* 顶部导航样式 */
.spelling-header {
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

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  padding: 30rpx;
  text-align: center;
  min-height: auto;
}

.empty-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #555;
  margin-bottom: 0;
}

.empty-subtext {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 5rpx;
}

/* 自定义按钮样式 */
.custom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 32rpx;
  font-size: 32rpx;
  font-weight: 600;
  height: 100rpx;
  transition: all 0.3s ease;
}

.start-learn-btn {
  margin-top: 5rpx;
  width: 300rpx;
  height: 90rpx;
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
  border: none;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.spelling-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.word-meaning {
  padding: 40rpx 30rpx;
}

.meaning-label {
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 20rpx;
  display: block;
  color: #555;
}

.meaning-content {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.meaning-item {
  font-size: 28rpx;
  line-height: 40rpx;
}

.part-of-speech {
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
  margin-right: 10rpx;
}

.definition {
  color: #555;
}

.input-area {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.common-input {
  flex: 1;
  height: 100rpx;
  padding: 0 30rpx;
  font-size: 32rpx;
  color: #555;
  background: rgba(240, 248, 255, 0.7);
  border: none;
  border-radius: 32rpx;
}

.common-input::placeholder {
  color: #999;
}

.sound-btn {
  width: 100rpx;
  height: 100rpx;
  padding: 0;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sound-btn.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.feedback {
  padding: 30rpx;
  text-align: center;
  font-size: 28rpx;
}

.correct-feedback {
  color: #52c41a;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
}

.incorrect-feedback {
  color: #ff4d4f;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
}

.correct-answer {
  margin-top: 20rpx;
  font-size: 26rpx;
  padding: 20rpx;
  background: rgba(111, 168, 255, 0.1);
  border-radius: 16rpx;
  color: rgba(111, 168, 255, 0.8);
}

.action-buttons {
  margin-top: 30rpx;
  display: flex;
  gap: 20rpx;
}

.check-btn,
.next-btn,
.retry-btn {
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
}

.completed-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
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
  width: 100%;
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
  width: 100%;
}

.retry-btn {
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
}

.home-btn {
  background: rgba(240, 248, 255, 0.7);
  color: rgba(111, 168, 255, 0.8);
}
</style>