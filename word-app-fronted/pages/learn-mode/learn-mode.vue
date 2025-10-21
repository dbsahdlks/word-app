<template>
  <view class="learn-mode-page">
    <!-- 顶部导航 -->
    <view class="learn-header">
      <button class="back-btn common-card card-hover" @click="goBack">
        <uni-icons type="arrow-left" size="32" color="#ffffff" />
      </button>
      <text class="header-title">{{ wordbookName }} - 学习模式</text>
      <view class="progress-indicator">
        <text class="progress-text">{{ currentIndex + 1 }}/{{ words.length }}</text>
      </view>
    </view>

    <!-- 学习进度 -->
    <view class="progress-section common-card">
      <view class="progress-info">
        <text class="progress-label">学习进度</text>
        <text class="progress-count">{{ learnedCount }}/{{ words.length }}</text>
      </view>
      <progress
        :percent="progressPercent"
        :stroke-width="10"
        activeColor="rgba(111, 168, 255, 0.8)"
        backgroundColor="rgba(225, 240, 255, 0.7)"
      />
    </view>

    <!-- 单词显示区域 -->
    <view class="word-display common-card" v-if="currentWord && !showResult">
      <view class="word-main">
        <text class="word-text">{{ currentWord.word }}</text>
        <button class="sound-btn common-card card-hover" @click="playSound(currentWord.word)">
          <uni-icons type="sound" size="36" color="#ffffff" />
        </button>
      </view>
      <text class="phonetic" v-if="currentWord.phonetic">[{{ currentWord.phonetic }}]</text>
      
      <!-- 词性和释义 -->
      <view class="meaning-section" v-if="showMeaning">
        <view class="part-of-speech" v-if="currentWord.partOfSpeech">
          <text class="pos-label">{{ currentWord.partOfSpeech }}</text>
        </view>
        <text class="definition">{{ currentWord.definition }}</text>
        <text class="example" v-if="currentWord.example">{{ currentWord.example }}</text>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button class="action-btn show-meaning-btn common-card card-hover" @click="toggleMeaning">
          <uni-icons type="eye" size="28" color="#ffffff" />
          <text>{{ showMeaning ? '隐藏释义' : '显示释义' }}</text>
        </button>
      </view>
    </view>

    <!-- 掌握程度选择 -->
    <view class="mastery-section common-card" v-if="currentWord && !showResult">
      <text class="section-title">掌握程度</text>
      <view class="mastery-buttons">
        <button class="mastery-btn difficult common-card card-hover" @click="markWord('difficult')">
          <uni-icons type="close" size="32" color="#ffffff" />
          <text>不认识</text>
        </button>
        <button class="mastery-btn familiar common-card card-hover" @click="markWord('familiar')">
          <uni-icons type="help" size="32" color="#ffffff" />
          <text>有点印象</text>
        </button>
        <button class="mastery-btn known common-card card-hover" @click="markWord('known')">
          <uni-icons type="checkmark" size="32" color="#ffffff" />
          <text>已掌握</text>
        </button>
      </view>
    </view>

    <!-- 学习结果 -->
    <view class="result-section common-card" v-if="showResult">
      <view class="result-icon">
        <uni-icons :type="resultIcon" size="80" :color="resultColor" />
      </view>
      <text class="result-title">{{ resultTitle }}</text>
      <text class="result-message">{{ resultMessage }}</text>
      
      <view class="result-actions">
        <button class="result-btn next-btn common-card card-hover" @click="nextWord">
          <text>下一个单词</text>
        </button>
        <button class="result-btn finish-btn common-card card-hover" @click="finishLearning">
          <text>结束学习</text>
        </button>
      </view>
    </view>

    <!-- 完成学习 -->
    <view class="completion-section common-card" v-if="isCompleted">
      <view class="completion-icon">
        <view class="icon-circle common-card card-hover">
          <uni-icons type="checkmark" size="60" color="#ffffff" />
        </view>
      </view>
      <text class="completion-title">恭喜完成本次学习！</text>
      <view class="completion-stats">
        <view class="stat-item">
          <text class="stat-number">{{ learnedCount }}</text>
          <text class="stat-label">学习单词</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ masteredCount }}</text>
          <text class="stat-label">已掌握</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ difficultCount }}</text>
          <text class="stat-label">需复习</text>
        </view>
      </view>
      <view class="completion-actions">
        <button class="completion-btn review-btn common-card card-hover" @click="startReview">
          <uni-icons type="refresh" size="28" color="#ffffff" />
          <text>复习难点</text>
        </button>
        <button class="completion-btn home-btn common-card card-hover" @click="goBack">
          <text>返回学习</text>
        </button>
      </view>
    </view>

    <!-- 加载状态 -->
    <view class="loading-overlay" v-if="loading">
      <view class="loading-spinner" />
      <text class="loading-text">加载中...</text>
    </view>
  </view>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import { pronounceWord } from '@/common/utils/speech.js'

// 导入词书数据
import cet4Words from '@/static/words/cet4.json'
import cet6Words from '@/static/words/cet6.json'
import postgraduateWords from '@/static/words/postgraduate.json'

export default {
  data() {
    return {
      wordbookId: '',
      wordbookName: '',
      words: [],
      currentIndex: 0,
      learnedWords: [],
      showMeaning: false,
      showResult: false,
      currentResult: '',
      loading: false,
      isCompleted: false
    }
  },

  computed: {
    ...mapGetters(['learnedWords', 'wordBook']),
    
    currentWord() {
      return this.words[this.currentIndex] || null
    },

    learnedCount() {
      return this.learnedWords.length
    },

    progressPercent() {
      return Math.min(100, Math.round((this.learnedCount / this.words.length) * 100))
    },

    masteredCount() {
      return this.learnedWords.filter(word => word.mastery === 'known').length
    },

    difficultCount() {
      return this.learnedWords.filter(word => word.mastery === 'difficult').length
    },

    resultIcon() {
      const icons = {
        difficult: 'close',
        familiar: 'help',
        known: 'checkmark'
      }
      return icons[this.currentResult] || 'help'
    },

    resultColor() {
      const colors = {
        difficult: '#FF3B30',
        familiar: '#FF9500',
        known: '#4CD964'
      }
      return colors[this.currentResult] || '#FF9500'
    },

    resultTitle() {
      const titles = {
        difficult: '需要加强记忆',
        familiar: '继续努力',
        known: '掌握得很好'
      }
      return titles[this.currentResult] || '学习完成'
    },

    resultMessage() {
      const messages = {
        difficult: '这个单词需要多加复习',
        familiar: '再多练习几次就能掌握了',
        known: '恭喜！这个单词已经掌握了'
      }
      return messages[this.currentResult] || '继续学习下一个单词'
    }
  },

  onLoad(options) {
    this.wordbookId = options.wordbook || 'cet4'
    this.loadWordbook()
    this.setupWordbookName()
  },

  methods: {
    ...mapActions(['saveLearningProgress', 'addToWordBook', 'updateMasteredWords']),

    loadWordbook() {
      const wordbooks = {
        cet4: cet4Words,
        cet6: cet6Words,
        postgraduate: postgraduateWords
      }

      this.words = wordbooks[this.wordbookId] || cet4Words
      // 随机打乱单词顺序
      this.shuffleWords()
    },

    setupWordbookName() {
      const names = {
        cet4: 'CET-4',
        cet6: 'CET-6',
        postgraduate: '考研英语'
      }
      this.wordbookName = names[this.wordbookId] || '默认词书'
    },

    shuffleWords() {
      for (let i = this.words.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[this.words[i], this.words[j]] = [this.words[j], this.words[i]]
      }
    },

    playSound(word) {
      pronounceWord(word)
    },

    toggleMeaning() {
      this.showMeaning = !this.showMeaning
    },

    async markWord(mastery) {
      this.loading = true
      this.currentResult = mastery

      try {
        const wordData = {
          ...this.currentWord,
          level: this.wordbookId,
          mastery: mastery,
          learnedAt: new Date().toISOString()
        }

        // 保存学习进度
        const isKnown = mastery === 'known'
        await this.saveLearningProgress({
          wordData: wordData,
          isKnown: isKnown
        })

        // 如果是难点单词，添加到单词本
        if (mastery === 'difficult') {
          await this.addToWordBook(wordData)
        }

        // 记录已学习的单词
        this.learnedWords.push({
          ...wordData,
          index: this.currentIndex
        })

        // 显示结果
        this.showResult = true
        this.showMeaning = false

      } catch (error) {
        console.error('保存学习进度失败:', error)
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },

    nextWord() {
      this.showResult = false
      this.showMeaning = false

      if (this.currentIndex < this.words.length - 1) {
        this.currentIndex++
      } else {
        // 所有单词学习完成
        this.completeLearning()
      }
    },

    completeLearning() {
      this.isCompleted = true
      
      // 更新已掌握的单词
      const masteredWords = this.learnedWords
        .filter(word => word.mastery === 'known')
        .map(word => ({ word: word.word, definition: word.definition }))
      
      if (masteredWords.length > 0) {
        this.updateMasteredWords(masteredWords)
      }
    },

    startReview() {
      // 筛选需要复习的单词（难点单词）
      const reviewWords = this.words.filter((word, index) => {
        const learnedWord = this.learnedWords.find(lw => lw.index === index)
        return learnedWord && learnedWord.mastery === 'difficult'
      })

      if (reviewWords.length > 0) {
        this.words = reviewWords
        this.currentIndex = 0
        this.learnedWords = []
        this.isCompleted = false
        this.showResult = false
        this.showMeaning = false
      } else {
        uni.showToast({
          title: '没有需要复习的单词',
          icon: 'none'
        })
      }
    },

    finishLearning() {
      uni.navigateBack()
    },

    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.learn-mode-page {
  padding: 30rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
}

.learn-header {
  display: flex;
  justify-content: space-between;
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
}

.header-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #333;
  text-align: center;
  flex: 1;
}

.progress-indicator {
  width: 80rpx;
}

.progress-text {
  font-size: 24rpx;
  color: #666;
  font-weight: 600;
}

.progress-section {
  padding: 25rpx;
  margin-bottom: 30rpx;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.progress-label {
  font-size: 26rpx;
  font-weight: 600;
  color: #555;
}

.progress-count {
  font-size: 24rpx;
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
}

.word-display {
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
  text-align: center;
}

.word-main {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  margin-bottom: 15rpx;
}

.word-text {
  font-size: 52rpx;
  font-weight: 800;
  color: #333;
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

.phonetic {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.meaning-section {
  margin-top: 30rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid rgba(0, 0, 0, 0.1);
}

.part-of-speech {
  margin-bottom: 15rpx;
}

.pos-label {
  display: inline-block;
  padding: 8rpx 16rpx;
  background: rgba(111, 168, 255, 0.1);
  color: rgba(111, 168, 255, 0.8);
  border-radius: 20rpx;
  font-size: 22rpx;
  font-weight: 600;
}

.definition {
  display: block;
  font-size: 30rpx;
  color: #333;
  margin-bottom: 20rpx;
  line-height: 1.5;
}

.example {
  display: block;
  font-size: 24rpx;
  color: #666;
  font-style: italic;
  line-height: 1.4;
}

.action-buttons {
  margin-top: 30rpx;
}

.show-meaning-btn {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 20rpx 30rpx;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 25rpx;
  color: #fff;
  font-size: 26rpx;
  font-weight: 600;
}

.mastery-section {
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 25rpx;
  text-align: center;
}

.mastery-buttons {
  display: flex;
  justify-content: space-between;
  gap: 15rpx;
}

.mastery-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 25rpx 15rpx;
  border: none;
  border-radius: 20rpx;
  color: #fff;
  font-size: 24rpx;
  font-weight: 600;
}

.mastery-btn.difficult {
  background: rgba(255, 59, 48, 0.8);
}

.mastery-btn.familiar {
  background: rgba(255, 149, 0, 0.8);
}

.mastery-btn.known {
  background: rgba(76, 217, 100, 0.8);
}

.result-section {
  padding: 50rpx 30rpx;
  text-align: center;
  margin-bottom: 30rpx;
}

.result-icon {
  margin-bottom: 25rpx;
}

.result-title {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: #333;
  margin-bottom: 15rpx;
}

.result-message {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 35rpx;
}

.result-actions {
  display: flex;
  gap: 20rpx;
}

.result-btn {
  flex: 1;
  padding: 25rpx;
  border: none;
  border-radius: 25rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.next-btn {
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
}

.finish-btn {
  background: rgba(240, 248, 255, 0.7);
  color: rgba(111, 168, 255, 0.8);
}

.completion-section {
  padding: 60rpx 40rpx;
  text-align: center;
}

.completion-icon {
  margin-bottom: 35rpx;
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

.completion-title {
  display: block;
  font-size: 34rpx;
  font-weight: 800;
  color: #333;
  margin-bottom: 45rpx;
}

.completion-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 50rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.stat-number {
  font-size: 38rpx;
  font-weight: 800;
  color: rgba(111, 168, 255, 0.8);
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.completion-actions {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.completion-btn {
  padding: 28rpx;
  border: none;
  border-radius: 28rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.review-btn {
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
}

.home-btn {
  background: rgba(240, 248, 255, 0.7);
  color: rgba(111, 168, 255, 0.8);
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-spinner {
  width: 80rpx;
  height: 80rpx;
  border: 4rpx solid #f3f3f3;
  border-top: 4rpx solid rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20rpx;
}

.loading-text {
  color: #fff;
  font-size: 28rpx;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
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