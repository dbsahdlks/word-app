<template>
  <view class="spelling-page">
    <!-- 顶部进度条 -->
    <view class="progress-header">
      <view class="progress-bar">
        <view class="progress-fill" :style="{width: progressWidth}"></view>
      </view>
      <view class="progress-info">
        <text class="progress-text">{{ currentIndex + 1 }}/{{ words.length }}</text>
        <text class="data-source" :class="isUsingCloudData ? 'cloud' : 'mock'">
          {{ isUsingCloudData ? '云数据' : '模拟数据' }}
        </text>
      </view>
    </view>

    <!-- 单词拼写卡片 -->
    <view class="spelling-card" v-if="currentWord && !loading">
      <view class="hint-section">
        <text class="hint-title">中文释义：</text>
        <text class="hint-text">{{ currentWord.definition }}</text>
      </view>

      <view class="example-section" v-if="currentWord.example">
        <text class="example-title">例句：</text>
        <text class="example-text">{{ currentWord.example }}</text>
      </view>

      <!-- 输入区域 -->
      <view class="input-section">
        <text class="input-title">拼写单词：</text>
        <input 
          class="spelling-input" 
          v-model="userInput" 
          placeholder="请输入英文单词"
          :disabled="showResult"
          @confirm="checkSpelling"
        />
      </view>

      <!-- 结果显示 -->
      <view class="result-section" v-if="showResult">
        <text class="result-text" :class="isCorrect ? 'correct' : 'wrong'">
          {{ isCorrect ? '✓ 拼写正确' : '✗ 拼写错误' }}
        </text>
        <text class="correct-word">正确单词: {{ currentWord.word }}</text>
        <text class="phonetic" v-if="currentWord.pronunciation">
          发音: {{ currentWord.pronunciation }}
        </text>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button 
          class="action-btn check-btn" 
          @click="checkSpelling"
          :disabled="!userInput.trim() || showResult"
        >
          <text class="btn-text">检查</text>
        </button>
        <button 
          class="action-btn next-btn" 
          @click="nextWord"
          v-if="showResult"
        >
          <text class="btn-text">{{ currentIndex < words.length - 1 ? '下一个' : '完成' }}</text>
        </button>
      </view>
    </view>

    <!-- 加载状态 -->
    <view class="loading-section" v-if="loading">
      <text class="loading-text">{{ loadingMessage }}</text>
      
      <!-- 连接测试结果 -->
      <view class="connection-status" v-if="connectionTestResult">
        <text class="status-title">连接测试结果:</text>
        <text class="status-item" :class="connectionTestResult.uniCloud ? 'success' : 'error'">
          uniCloud对象: {{ connectionTestResult.uniCloud ? '存在' : '不存在' }}
        </text>
        <text class="status-item" :class="connectionTestResult.database ? 'success' : 'error'">
          数据库: {{ connectionTestResult.database ? '可用' : '不可用' }}
        </text>
        <text class="status-item" :class="connectionTestResult.collection ? 'success' : 'error'">
          集合查询: {{ connectionTestResult.collection ? '成功' : '失败' }}
        </text>
        <text class="status-item" v-if="connectionTestResult.error">
          错误信息: {{ connectionTestResult.error }}
        </text>
      </view>

      <button class="retry-btn" @click="retryLoadWords">
        <text class="btn-text">重新连接</text>
      </button>

      <view class="tip-section" v-if="!isUsingCloudData">
        <text class="tip-text">提示：当前使用模拟数据</text>
        <text class="tip-text">如需使用云数据库，请检查以下问题：</text>
        <text class="tip-detail">1. 确保项目已关联uniCloud服务空间</text>
        <text class="tip-detail">2. 检查manifest.json中的uniCloud配置</text>
        <text class="tip-detail">3. 确认服务空间中有words集合</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      words: [],
      currentIndex: 0,
      currentWord: null,
      userInput: '',
      showResult: false,
      isCorrect: false,
      loading: true,
      wordbook: '',
      loadingMessage: '正在连接云数据库...',
      isUsingCloudData: false,
      connectionTestResult: null,
      dbInstance: null,
      cloudSpaceInfo: '未知'
    }
  },
  computed: {
    progressWidth() {
      return this.words.length > 0 ? `${((this.currentIndex + 1) / this.words.length) * 100}%` : '0%'
    }
  },
  onLoad(options) {
    console.log('拼写页面加载，参数:', options)
    this.wordbook = options.wordbook || 'cet4'
    this.loadWords()
  },
  methods: {
    // 主要的单词加载方法 - 先尝试连接云数据库
    async loadWords() {
      try {
        uni.showLoading({
          title: '连接云数据库...'
        })

        console.log('开始加载单词，词书:', this.wordbook)
        
        // 先运行连接测试
        this.loadingMessage = '测试uniCloud连接...'
        const connectionResult = await this.runConnectionTest()
        
        if (connectionResult.success) {
          // 连接成功，从云数据库获取数据
          this.loadingMessage = '从云数据库加载单词...'
          await this.loadWordsFromCloud()
        } else {
          // 连接失败，使用模拟数据
          this.loadingMessage = '云数据库连接失败，使用模拟数据'
          throw new Error('云数据库连接失败: ' + connectionResult.error)
        }
        
      } catch (error) {
        console.error('获取单词失败:', error)
        this.loadingMessage = `加载失败: ${error.message}`
        this.useMockData()
      } finally {
        uni.hideLoading()
      }
    },

    // 运行完整的连接测试 - 与study-page相同
    async runConnectionTest() {
      try {
        this.loadingMessage = '运行连接测试...'
        
        const result = {
          uniCloud: false,
          database: false,
          collection: false,
          success: false,
          error: null
        }
    
        // 测试1: 检查uniCloud对象
        console.log('测试1: 检查uniCloud对象...')
        if (typeof uniCloud === 'undefined') {
          result.error = 'uniCloud对象未定义'
          this.connectionTestResult = result
          return result
        }
        result.uniCloud = true
    
        // 测试2: 检查数据库对象
        console.log('测试2: 检查数据库对象...')
        try {
          this.dbInstance = uniCloud.database()
          if (!this.dbInstance) {
            result.error = '无法获取数据库实例'
            this.connectionTestResult = result
            return result
          }
          result.database = true
        } catch (dbError) {
          result.error = `数据库初始化失败: ${dbError.message}`
          this.connectionTestResult = result
          return result
        }
    
        // 测试3: 测试集合查询 - 修复数据结构判断
        console.log('测试3: 测试集合查询...')
        try {
          const testRes = await this.dbInstance.collection('words').limit(1).get()
          console.log('集合查询完整结果:', testRes)
          
          // 修复：数据在 testRes.result.data 中
          if (testRes && 
              testRes.result && 
              testRes.result.data !== undefined && 
              Array.isArray(testRes.result.data)) {
            // 查询成功，不管有没有数据都算连接成功
            result.collection = true
            result.success = true
            this.cloudSpaceInfo = `连接成功，找到 ${testRes.result.data.length} 条数据`
            console.log('✅ 集合查询成功，数据结构正常')
          } else {
            result.error = `集合查询返回异常结果结构: ${JSON.stringify(testRes)}`
            console.error('❌ 集合查询结果结构异常:', testRes)
          }
        } catch (queryError) {
          result.error = `集合查询失败: ${queryError.message}`
          console.error('❌ 集合查询异常:', queryError)
        }
    
        this.connectionTestResult = result
        console.log('连接测试最终结果:', result)
        return result
    
      } catch (error) {
        console.error('连接测试整体异常:', error)
        const result = {
          uniCloud: false,
          database: false,
          collection: false,
          success: false,
          error: error.message
        }
        this.connectionTestResult = result
        return result
      }
    },

    // 从云数据库加载单词 - 与study-page相同的方法
    async loadWordsFromCloud() {
      try {
        this.loadingMessage = '查询云数据库...'
        
        const db = uniCloud.database()
        
        // 构建词库映射和范围信息 - 与study-page相同
        const libraryInfo = {
          'cet4': { name: 'CET-4', skip: 0, limit: 194 },
          'cet6': { name: 'CET-6', skip: 194, limit: 200 },
          'gaokao': { name: 'GAOKAO', skip: 394, limit: 200 },
          'postgraduate': { name: 'POSTGRADUATE', skip: 594, limit: 200 },
          'highschool': { name: 'HIGHSCHOOL', skip: 794, limit: 200 }
        }
        
        const libInfo = libraryInfo[this.wordbook] || { 
          name: this.wordbook.toUpperCase(), 
          skip: 0, 
          limit: 20 // 拼写练习固定加载20个单词
        }
        
        console.log(`查询词库: ${libInfo.name}，范围: ${libInfo.skip}-${libInfo.skip + libInfo.limit}`)
    
        // 直接使用范围查询（最高效）- 与study-page相同
        const res = await db.collection('words')
          .skip(libInfo.skip)
          .limit(Math.min(libInfo.limit, 20))
          .get()
    
        const data = res.result && res.result.data ? res.result.data : res.data
        
        console.log('范围查询结果数量:', data.length)
        
        if (data && data.length > 0) {
          this.words = data
          this.isUsingCloudData = true
          console.log(`成功获取 ${this.words.length} 个${libInfo.name}单词`)
          this.loadCurrentWord()
          this.loading = false
        } else {
          throw new Error(`词库"${libInfo.name}"在数据库中未找到匹配的单词`)
        }
        
      } catch (error) {
        console.error('从云数据库加载失败:', error)
        throw error
      }
    },
    
    // 重新加载单词
    retryLoadWords() {
      this.loading = true
      this.loadWords()
    },

    // 模拟数据（备用）- 与study-page相同的模拟数据
    useMockData() {
      console.log('使用模拟数据')
      this.loadingMessage = '加载模拟数据...'
      this.isUsingCloudData = false
      
      const mockWords = [
        {
          _id: '1',
          word: 'academic',
          pronunciation: '/ˌækəˈdemɪk/',
          definition: 'adj. 学术的，学院的',
          example: 'She has a strong academic background.'
        },
        {
          _id: '2',
          word: 'colorful',
          pronunciation: '/ˈkʌlərfl/',
          definition: 'adj. 多彩的，华美的，色彩的',
          example: 'Many colorful stickers are on the wall.'
        },
        {
          _id: '3',
          word: 'abandon',
          pronunciation: '/əˈbændən/',
          definition: 'v. 放弃，抛弃',
          example: 'They had to abandon the sinking ship.'
        },
        {
          _id: '4',
          word: 'benefit',
          pronunciation: '/ˈbenɪfɪt/',
          definition: 'n. 好处，利益 v. 受益',
          example: 'Regular exercise has many health benefits.'
        },
        {
          _id: '5',
          word: 'challenge',
          pronunciation: '/ˈtʃælɪndʒ/',
          definition: 'n. 挑战 v. 挑战',
          example: 'This project presents a new challenge.'
        },
        {
          _id: '6',
          word: 'develop',
          pronunciation: '/dɪˈveləp/',
          definition: 'v. 发展，开发',
          example: 'The company plans to develop new products.'
        },
        {
          _id: '7',
          word: 'efficient',
          pronunciation: '/ɪˈfɪʃnt/',
          definition: 'adj. 有效率的',
          example: 'The new system is more efficient.'
        },
        {
          _id: '8',
          word: 'global',
          pronunciation: '/ˈɡloʊbl/',
          definition: 'adj. 全球的，全世界的',
          example: 'Climate change is a global problem.'
        },
        {
          _id: '9',
          word: 'historical',
          pronunciation: '/hɪˈstɔːrɪkl/',
          definition: 'adj. 历史的，历史学的',
          example: 'The city has many historical buildings.'
        },
        {
          _id: '10',
          word: 'individual',
          pronunciation: '/ˌɪndɪˈvɪdʒuəl/',
          definition: 'adj. 个人的，个体的 n. 个人',
          example: 'Each individual has unique talents.'
        }
      ]
      
      this.words = mockWords.slice(0, 10) // 拼写练习用10个单词
      console.log(`使用模拟数据，共 ${this.words.length} 个单词`)
      this.loadCurrentWord()
      this.loading = false
    },

    // 加载当前单词 - 添加错误处理
    loadCurrentWord() {
      try {
        if (this.words.length === 0) {
          console.log('没有单词可加载')
          this.loadingMessage = '没有单词数据'
          this.loading = false
          return
        }
        
        if (this.currentIndex >= this.words.length) {
          this.currentIndex = 0
        }
        
        this.currentWord = this.words[this.currentIndex]
        console.log('加载当前单词:', this.currentWord.word)
        this.resetState()
      } catch (error) {
        console.error('加载当前单词失败:', error)
        uni.showToast({
          title: '加载单词失败',
          icon: 'none'
        })
      }
    },

    resetState() {
      this.userInput = ''
      this.showResult = false
      this.isCorrect = false
    },

    checkSpelling() {
      if (!this.userInput.trim()) return
      
      this.isCorrect = this.userInput.trim().toLowerCase() === this.currentWord.word.toLowerCase()
      this.showResult = true
      
      // 记录学习进度
      this.recordLearningProgress()
    },

    recordLearningProgress() {
      const wordRecord = {
        id: this.currentWord._id,
        word: this.currentWord.word,
        wordbook: this.wordbook,
        learnedAt: new Date().getTime(),
        isCorrect: this.isCorrect,
        type: 'spelling'
      }
      
      const learnedWords = uni.getStorageSync('learnedWords') || []
      if (!learnedWords.some(w => w.id === wordRecord.id && w.type === 'spelling')) {
        learnedWords.push(wordRecord)
        uni.setStorageSync('learnedWords', learnedWords)
      }
    },

    nextWord() {
      if (this.currentIndex < this.words.length - 1) {
        this.currentIndex++
        this.loadCurrentWord()
      } else {
        uni.showModal({
          title: '完成',
          content: '您已完成所有单词拼写练习！',
          showCancel: false,
          success: () => {
            uni.navigateBack()
          }
        })
      }
    }
  }
}
</script>

<style scoped>
.spelling-page {
  padding: 0;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.progress-header {
  padding: 40rpx 30rpx 20rpx;
  background: transparent;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.progress-bar {
  width: 100%;
  height: 8rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4rpx;
  margin-bottom: 20rpx;
}

.progress-fill {
  height: 100%;
  background: #4CD964;
  border-radius: 4rpx;
  transition: width 0.3s ease;
}

.progress-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 10rpx;
  width: 100%;
}

.progress-text {
  font-size: 28rpx;
  color: #FFFFFF;
  text-align: center;
  display: block;
}

.data-source {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-weight: bold;
  margin-top: 10rpx;
}

.data-source.cloud {
  background: #4CD964;
  color: white;
}

.data-source.mock {
  background: #FF9500;
  color: white;
}

.spelling-card {
  margin: 30rpx;
  padding: 40rpx 30rpx;
  background: #FFFFFF;
  border-radius: 20rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
}

.hint-section {
  margin-bottom: 30rpx;
}

.hint-title {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 10rpx;
  font-weight: 600;
}

.hint-text {
  display: block;
  font-size: 32rpx;
  color: #333;
  font-weight: 700;
}

.example-section {
  padding: 20rpx;
  background: #F8F8F8;
  border-radius: 12rpx;
  margin-bottom: 30rpx;
}

.example-title {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.example-text {
  display: block;
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}

.input-section {
  margin-bottom: 30rpx;
}

.input-title {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 15rpx;
  font-weight: 600;
}

.spelling-input {
  width: 100%;
  height: 100rpx;
  border: 2rpx solid #E0E0E0;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 32rpx;
  background: #F8F8F8;
}

.result-section {
  padding: 30rpx;
  background: #F8F8F8;
  border-radius: 12rpx;
  margin-bottom: 30rpx;
}

.result-text {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  margin-bottom: 15rpx;
}

.result-text.correct {
  color: #4CD964;
}

.result-text.wrong {
  color: #FF3B30;
}

.correct-word {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.phonetic {
  display: block;
  font-size: 26rpx;
  color: #666;
  font-style: italic;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  height: 100rpx;
  border: none;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: 600;
}

.check-btn {
  background: #007AFF;
  color: #FFFFFF;
}

.check-btn:disabled {
  background: #CCCCCC;
  color: #999999;
}

.next-btn {
  background: #4CD964;
  color: #FFFFFF;
}

.btn-text {
  color: inherit;
}

.loading-section {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 60vh;
  gap: 30rpx;
  padding: 0 30rpx;
}

.loading-text {
  font-size: 32rpx;
  color: #FFFFFF;
  text-align: center;
}

.connection-status {
  background: rgba(255, 255, 255, 0.1);
  padding: 30rpx;
  border-radius: 16rpx;
  width: 100%;
  max-width: 600rpx;
}

.status-title {
  display: block;
  font-size: 28rpx;
  color: #FFFFFF;
  font-weight: bold;
  margin-bottom: 20rpx;
  text-align: center;
}

.status-item {
  display: block;
  font-size: 26rpx;
  margin-bottom: 10rpx;
  padding: 8rpx 0;
}

.status-item.success {
  color: #4CD964;
}

.status-item.error {
  color: #FF3B30;
}

.retry-btn {
  background: #FFFFFF;
  color: #007AFF;
  border: none;
  padding: 20rpx 40rpx;
  border-radius: 50rpx;
  font-size: 28rpx;
  width: 200rpx;
}

.tip-section {
  background: rgba(255, 255, 255, 0.1);
  padding: 30rpx;
  border-radius: 16rpx;
  margin-top: 30rpx;
  width: 100%;
  max-width: 600rpx;
}

.tip-text {
  display: block;
  font-size: 26rpx;
  color: #FFFFFF;
  text-align: center;
  margin-bottom: 10rpx;
  font-weight: bold;
}

.tip-detail {
  display: block;
  font-size: 24rpx;
  color: #FFFFFF;
  text-align: left;
  margin-bottom: 8rpx;
  padding-left: 20rpx;
}
</style>