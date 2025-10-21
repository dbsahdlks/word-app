<template>
  <view class="study-page">
    <!-- 顶部进度条 -->
    <view class="progress-header">
      <view class="progress-bar">
        <view class="progress-fill" :style="{width: progressWidth}"></view>
      </view>
      <view class="progress-info">
        <text class="progress-text">{{ currentIndex + 1 }}/{{ words.length }}</text>
        <text class="today-progress" v-if="!reviewMode">
          今日已学: {{ todayLearnedCount }}/{{ dailyTarget }}
        </text>
        <text class="review-mode" v-else>
          复习模式: {{ currentIndex + 1 }}/{{ reviewWords.length }}
        </text>
      </view>
      <text class="data-source" :class="isUsingCloudData ? 'cloud' : 'mock'">
        {{ isUsingCloudData ? '云数据' : '模拟数据' }}
      </text>
    </view>

    <!-- 单词卡片 -->
    <view class="word-card" v-if="currentWord && !loading">
      <view class="word-header">
        <text class="word-text">{{ currentWord.word }}</text>
        <button class="sound-btn" @click="playSound(currentWord.word)">
          <text class="sound-icon">🔊</text>
        </button>
      </view>
      
      <view class="phonetic">{{ currentWord.pronunciation }}</view>
      
      <view class="example-section">
        <text class="example-text">{{ currentWord.example }}</text>
      </view>

      <!-- 选项区域 -->
      <view class="options-section">
        <text class="section-title">选择正确释义：</text>
        <view class="options-list">
          <button 
            v-for="(option, index) in currentOptions" 
            :key="index"
            class="option-btn"
            :class="{
              'selected': selectedIndex === index,
              'correct': showResult && index === correctIndex,
              'wrong': showResult && selectedIndex === index && selectedIndex !== correctIndex
            }"
            @click="selectOption(index)"
            :disabled="showResult"
          >
            <text class="option-text">{{ option }}</text>
          </button>
        </view>
      </view>

      <!-- 结果显示 -->
      <view class="result-section" v-if="showResult">
        <text class="result-text" :class="isAnswerCorrect ? 'correct' : 'wrong'">
          {{ isAnswerCorrect ? '✓ 回答正确' : '✗ 回答错误' }}
        </text>
        <text class="correct-definition">正确答案: {{ currentWord.definition }}</text>
        <text class="selected-definition" v-if="!isAnswerCorrect">
          你的选择: {{ currentOptions[selectedIndex] }}
        </text>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons" v-if="showResult">
        <button class="action-btn next-btn" @click="nextWord">
          <text class="btn-text">{{ currentIndex < words.length - 1 ? '下一个' : '完成学习' }}</text>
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
      
      <button class="test-btn" @click="runConnectionTest">
        <text class="btn-text">运行连接测试</text>
      </button>

      <view class="tip-section" v-if="!isUsingCloudData">
        <text class="tip-text">提示：当前使用模拟数据</text>
        <text class="tip-text">如需使用云数据库，请检查以下问题：</text>
        <text class="tip-detail">1. 确保项目已关联uniCloud服务空间</text>
        <text class="tip-detail">2. 检查manifest.json中的uniCloud配置</text>
        <text class="tip-detail">3. 确认服务空间中有words集合</text>
      </view>
    </view>

    <!-- 修改调试面板 -->
    <view class="debug-panel" v-if="showDebug">
      <text class="debug-title">调试信息</text>
      <text class="debug-item">uniCloud对象: {{ uniCloudType }}</text>
      <text class="debug-item">数据库对象: {{ dbInstance ? '存在' : '不存在' }}</text>
      <text class="debug-item">服务空间: {{ cloudSpaceInfo }}</text>
      <text class="debug-item">连接测试: {{ JSON.stringify(connectionTestResult) }}</text>
      <button class="debug-toggle" @click="showDebug = !showDebug">隐藏调试</button>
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
      currentOptions: [],
      selectedIndex: -1,
      correctIndex: -1,
      showResult: false,
      wordbook: '',
      dailyTarget: 15,
      learnedWords: [],
      loadingMessage: '正在连接云数据库...',
      loading: true,
      isUsingCloudData: false,
      connectionTestResult: null,
      dbInstance: null,
      cloudSpaceInfo: '未知',
      showDebug: true,
      uniCloudType: 'unknown',
      todayLearnedCount: 0, // 今日已新学数量
      correctWords: [], // 做对的单词列表，用于复习
      reviewMode: false, // 是否处于复习模式
      reviewWords: [] // 复习单词列表
    }
  },
  computed: {
    progressWidth() {
      return this.words.length > 0 ? `${((this.currentIndex + 1) / this.words.length) * 100}%` : '0%'
    },
    isAnswerCorrect() {
      if (this.selectedIndex === -1) return false
      return this.currentOptions[this.selectedIndex] === this.currentWord.definition
    }
  },
  onLoad(options) {
    console.log('学习页面加载，参数:', options)
    this.wordbook = options.wordbook || 'cet4'
    this.dailyTarget = parseInt(options.dailyTarget) || 15
    this.loadLearnedWords()
    this.loadTodayProgress()
    this.loadWords()
    
    // 设置事件监听
    const eventChannel = this.getOpenerEventChannel()
    if (eventChannel) {
      eventChannel.on('syncData', (data) => {
        console.log('接收到同步数据请求', data)
      })
    }
  },
  onUnload() {
    // 页面卸载时同步数据
    this.syncLearningData()
    console.log('学习页面卸载，同步学习数据')
  },
  methods: {
    // 主要的单词加载方法 - 先尝试连接云数据库
    async loadWords() {
      try {
        uni.showLoading({
          title: '连接云数据库...'
        })

        console.log('开始加载单词，词书:', this.wordbook, '目标数量:', this.dailyTarget)
        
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

    // 运行完整的连接测试 - 修复版本
    async runConnectionTest() {
      try {
        this.loadingMessage = '运行连接测试...'
        
        // 更新 uniCloud 类型信息
        this.uniCloudType = typeof uniCloud
        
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
    
    // 从云数据库加载单词 - 完全修复版本
    async loadWordsFromCloud() {
      try {
        this.loadingMessage = '查询云数据库...'
        
        const db = uniCloud.database()
        
        // 构建词库映射和范围信息
        const libraryInfo = {
          'cet4': { name: 'CET-4', skip: 0, limit: 194 },
          'cet6': { name: 'CET-6', skip: 194, limit: 200 },
          'gaokao': { name: 'GAOKAO', skip: 394, limit: 200 },
          'postgraduate': { name: 'POSTGRADUATE', skip: 594, limit: 200 }
        }
        
        const libInfo = libraryInfo[this.wordbook] || { 
          name: this.wordbook.toUpperCase(), 
          skip: 0, 
          limit: this.dailyTarget 
        }
        
        console.log(`查询词库: ${libInfo.name}，范围: ${libInfo.skip}-${libInfo.skip + libInfo.limit}`)
    
        // 直接使用范围查询（最高效）
        const res = await db.collection('words')
          .skip(libInfo.skip)
          .limit(Math.min(libInfo.limit, this.dailyTarget))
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

    // 模拟数据（备用）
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
          example: 'She has a strong academic background.',
          options: ['学术的', '商业的', '艺术的', '技术的'],
          library: 'CET-4'
        },
        {
          _id: '2',
          word: 'colorful',
          pronunciation: '/ˈkʌlərfl/',
          definition: 'adj. 多彩的，华美的，色彩的',
          example: 'Many colorful stickers are on the wall.',
          options: ['多彩的', '单调的', '黑暗的', '明亮的'],
          library: 'CET-4'
        },
        {
          _id: '3',
          word: 'abandon',
          pronunciation: '/əˈbændən/',
          definition: 'v. 放弃，抛弃',
          example: 'They had to abandon the sinking ship.',
          options: ['放弃', '坚持', '开始', '完成'],
          library: 'CET-4'
        },
        {
          _id: '4',
          word: 'benefit',
          pronunciation: '/ˈbenɪfɪt/',
          definition: 'n. 好处，利益 v. 受益',
          example: 'Regular exercise has many health benefits.',
          options: ['好处', '坏处', '成本', '风险'],
          library: 'CET-4'
        },
        {
          _id: '5',
          word: 'challenge',
          pronunciation: '/ˈtʃælɪndʒ/',
          definition: 'n. 挑战 v. 挑战',
          example: 'This project presents a new challenge.',
          options: ['挑战', '机会', '问题', '解决方案'],
          library: 'CET-4'
        },
        {
          _id: '6',
          word: 'develop',
          pronunciation: '/dɪˈveləp/',
          definition: 'v. 发展，开发',
          example: 'The company plans to develop new products.',
          options: ['发展', '停止', '破坏', '购买'],
          library: 'CET-4'
        },
        {
          _id: '7',
          word: 'efficient',
          pronunciation: '/ɪˈfɪʃnt/',
          definition: 'adj. 有效率的',
          example: 'The new system is more efficient.',
          options: ['有效率的', '浪费的', '复杂的', '简单的'],
          library: 'CET-4'
        },
        {
          _id: '8',
          word: 'global',
          pronunciation: '/ˈɡloʊbl/',
          definition: 'adj. 全球的，全世界的',
          example: 'Climate change is a global problem.',
          options: ['全球的', '局部的', '国家的', '地区的'],
          library: 'CET-4'
        },
        {
          _id: '9',
          word: 'historical',
          pronunciation: '/hɪˈstɔːrɪkl/',
          definition: 'adj. 历史的，历史学的',
          example: 'The city has many historical buildings.',
          options: ['历史的', '现代的', '未来的', '虚构的'],
          library: 'CET-4'
        },
        {
          _id: '10',
          word: 'individual',
          pronunciation: '/ˌɪndɪˈvɪdʒuəl/',
          definition: 'adj. 个人的，个体的 n. 个人',
          example: 'Each individual has unique talents.',
          options: ['个人的', '集体的', '公共的', '社会的'],
          library: 'CET-4'
        }
      ]
      
      this.words = mockWords.slice(0, this.dailyTarget)
      console.log(`使用模拟数据，共 ${this.words.length} 个单词`)
      this.loadCurrentWord()
      this.loading = false
    },

    // 加载已学单词
    loadLearnedWords() {
      this.learnedWords = uni.getStorageSync('learnedWords') || []
      console.log('已学单词数量:', this.learnedWords.length)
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
        this.prepareOptions()
        this.resetState()
      } catch (error) {
        console.error('加载当前单词失败:', error)
        uni.showToast({
          title: '加载单词失败',
          icon: 'none'
        })
      }
    },
    
    // 加载今日学习进度
    loadTodayProgress() {
      const today = new Date().toDateString()
      const todayProgress = uni.getStorageSync('todayProgress') || {}
      
      if (todayProgress.date === today) {
        this.todayLearnedCount = todayProgress.learnedCount || 0
        this.correctWords = todayProgress.correctWords || []
        console.log(`加载今日进度: 已学习 ${this.todayLearnedCount} 个单词`)
      } else {
        // 新的一天，重置进度
        this.todayLearnedCount = 0
        this.correctWords = []
        this.saveTodayProgress()
        console.log('新的一天，重置学习进度')
      }
    },
    
    // 保存今日学习进度
    saveTodayProgress() {
      const today = new Date().toDateString()
      const todayProgress = {
        date: today,
        learnedCount: this.todayLearnedCount,
        correctWords: this.correctWords
      }
      uni.setStorageSync('todayProgress', todayProgress)
    },
    
    // 更新今日学习进度 - 修复版本
    updateTodayProgress(isCorrect) {
      if (isCorrect) {
        const wordId = this.currentWord._id
        
        // 检查是否是新学的单词（不在已学列表中）
        const isNewWord = !this.learnedWords.some(word => word.id === wordId)
        
        if (isNewWord) {
          // 只有新学的单词才计入今日新学
          this.todayLearnedCount++
          
          // 添加到做对单词列表
          this.correctWords.push({
            id: wordId,
            word: this.currentWord.word,
            definition: this.currentWord.definition,
            pronunciation: this.currentWord.pronunciation,
            example: this.currentWord.example,
            learnedAt: new Date().getTime()
          })
          
          console.log(`今日已学: ${this.todayLearnedCount}/${this.dailyTarget}`)
          this.saveTodayProgress()
          
          // 检查是否达到每日目标
          if (this.todayLearnedCount >= this.dailyTarget && !this.reviewMode) {
            setTimeout(() => {
              this.startReviewMode()
            }, 500)
          }
        }
      }
    },
    
    // 开始复习模式
    startReviewMode() {
      if (this.correctWords.length > 0) {
        this.reviewMode = true
        this.reviewWords = [...this.correctWords]
        this.words = this.reviewWords
        this.currentIndex = 0
        this.loadCurrentWord()
        
        uni.showToast({
          title: `已完成今日目标，开始复习 ${this.reviewWords.length} 个单词`,
          icon: 'success',
          duration: 2000
        })
        
        console.log('进入复习模式，复习单词:', this.reviewWords.length)
      }
    },
    
    // 复习模式下的下一个单词 - 修复版本
    nextWordInReview() {
      if (this.currentIndex < this.reviewWords.length - 1) {
        this.currentIndex++
        this.loadCurrentWord()
      } else {
        // 复习完成
        const correctCount = this.learnedWords.filter(word => word.isCorrect).length
        
        // 同步最终数据
        this.syncLearningData()
        
        uni.showModal({
          title: '恭喜',
          content: `您已完成今日学习和复习！\n新学 ${this.todayLearnedCount} 个单词\n复习 ${this.reviewWords.length} 个单词\n总答对 ${correctCount} 题`,
          showCancel: false,
          success: () => {
            uni.navigateBack()
          }
        })
      }
    },
    
    // 准备选项
    prepareOptions() {
      if (!this.currentWord) return
      
      const correctDefinition = this.currentWord.definition
      
      // 生成3个错误选项 + 1个正确选项
      let options = []
      
      // 添加正确选项
      options.push(correctDefinition)
      
      // 复习模式下使用不同的错误选项生成逻辑
      if (this.reviewMode) {
        // 复习模式下从所有已学单词中生成错误选项
        const wrongOptions = this.getReviewWrongOptions(3, correctDefinition)
        options = [...options, ...wrongOptions]
      } else {
        // 学习模式下从当前词库生成错误选项
        const wrongOptions = this.getWrongOptions(3, correctDefinition)
        options = [...options, ...wrongOptions]
      }
      
      // 随机打乱选项顺序
      this.currentOptions = this.shuffleArray(options)
      
      console.log('选项准备完成:', {
        正确释义: correctDefinition,
        所有选项: this.currentOptions,
        复习模式: this.reviewMode
      })
    },
    
    // 获取错误选项
    getWrongOptions(count, correctDefinition) {
      const allWords = this.words
      const wrongDefinitions = []
      
      // 从其他单词中随机选择定义作为错误选项
      const otherWords = allWords.filter(word => 
        word.definition !== correctDefinition && 
        word.definition && 
        word.definition.trim() !== ''
      )
      
      // 随机选择其他单词的定义
      for (let i = 0; i < count && i < otherWords.length; i++) {
        const randomIndex = Math.floor(Math.random() * otherWords.length)
        const wrongDef = otherWords[randomIndex].definition
        if (wrongDef && !wrongDefinitions.includes(wrongDef) && wrongDef !== correctDefinition) {
          wrongDefinitions.push(wrongDef)
        }
      }
      
      // 如果不够，使用备用选项
      while (wrongDefinitions.length < count) {
        const backupOption = this.getBackupOption(wrongDefinitions, correctDefinition)
        wrongDefinitions.push(backupOption)
      }
      
      return wrongDefinitions
    },
    
    // 复习模式下的错误选项生成
    getReviewWrongOptions(count, correctDefinition) {
      const wrongDefinitions = []
      const allLearnedWords = this.learnedWords
      
      // 从已学单词中随机选择定义作为错误选项
      const otherWords = allLearnedWords.filter(word => 
        word.definition !== correctDefinition && 
        word.definition && 
        word.definition.trim() !== ''
      )
      
      // 随机选择其他单词的定义
      for (let i = 0; i < count && i < otherWords.length; i++) {
        const randomIndex = Math.floor(Math.random() * otherWords.length)
        const wrongDef = otherWords[randomIndex].definition
        if (wrongDef && !wrongDefinitions.includes(wrongDef) && wrongDef !== correctDefinition) {
          wrongDefinitions.push(wrongDef)
        }
      }
      
      // 如果不够，使用备用选项
      while (wrongDefinitions.length < count) {
        const backupOption = this.getBackupOption(wrongDefinitions, correctDefinition)
        wrongDefinitions.push(backupOption)
      }
      
      return wrongDefinitions
    },
    
    // 备用选项
    getBackupOption(existingOptions, correctDefinition) {
      const backupOptions = [
        'adj. 强有力的；有权势的',
        'adj. 多彩的，华美的',
        'adj. 高兴的；令人愉快的',
        'adj. 学术的，学院的',
        'adj. 商业的，贸易的',
        'v. 放弃，抛弃',
        'n. 好处，利益',
        'n. 挑战',
        'v. 发展，开发',
        'adj. 有效率的',
        'adj. 全球的，全世界的',
        'adj. 历史的，历史学的',
        'adj. 个人的，个体的'
      ]
      
      // 从备用选项中选择一个不重复的
      const availableOptions = backupOptions.filter(opt => 
        !existingOptions.includes(opt) && opt !== correctDefinition
      )
      
      if (availableOptions.length > 0) {
        return availableOptions[Math.floor(Math.random() * availableOptions.length)]
      } else {
        // 如果都重复了，返回一个默认选项
        return 'n. 默认选项'
      }
    },

    // 随机打乱数组
    shuffleArray(array) {
      const newArray = [...array]
      for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]]
      }
      return newArray
    },

    // 选择选项 - 简化版本
    selectOption(index) {
      this.selectedIndex = index
      const selectedOption = this.currentOptions[index]
      const isCorrect = selectedOption === this.currentWord.definition
      
      this.showResult = true
      this.recordLearningProgress(isCorrect)
      
      console.log('选项选择结果:', {
        选择内容: selectedOption,
        正确答案: this.currentWord.definition,
        是否正确: isCorrect
      })
    },

    // 记录学习进度
    recordLearningProgress(isCorrect) {
      const wordRecord = {
        id: this.currentWord._id,
        word: this.currentWord.word,
        wordbook: this.wordbook, // 添加词书信息
        learnedAt: new Date().getTime(),
        isCorrect: isCorrect
      }
      
      // 添加到已学单词列表
      if (!this.learnedWords.some(w => w.id === wordRecord.id)) {
        this.learnedWords.push(wordRecord)
        uni.setStorageSync('learnedWords', this.learnedWords)
      }
      
      // 更新今日进度
      this.updateTodayProgress(isCorrect)
      
      // 同步到全局学习数据
      this.syncLearningData()
    },
    
    // 同步学习数据到主界面 - 增强版本
    syncLearningData() {
      try {
        // 触发主界面数据更新
        const eventChannel = this.getOpenerEventChannel()
        if (eventChannel) {
          eventChannel.emit('updateLearningData', {
            learnedCount: this.learnedWords.length,
            todayNewWords: this.todayLearnedCount
          })
          console.log('已通过事件通道同步数据到主界面')
        } else {
          console.log('事件通道不存在，通过存储同步数据')
        }
        
        // 更新本地存储的学习统计
        this.updateLearningStats()
        
        // 强制保存今日进度
        this.saveTodayProgress()
        
      } catch (error) {
        console.error('同步数据失败:', error)
      }
    },
    
    updateLearningStats() {
      const stats = uni.getStorageSync('learningStats') || {}
      const today = new Date().toDateString()
      
      if (!stats[today]) {
        stats[today] = {
          newWords: 0,
          reviewWords: 0,
          correctAnswers: 0
        }
      }
      
      stats[today].newWords = this.todayLearnedCount
      stats[today].correctAnswers = this.learnedWords.filter(word => word.isCorrect).length
      
      uni.setStorageSync('learningStats', stats)
    },
    
    // 播放发音
    playSound(word) {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(word)
        utterance.lang = 'en-US'
        utterance.rate = 0.8
        speechSynthesis.speak(utterance)
      } else {
        uni.showToast({
          title: '发音功能不支持',
          icon: 'none'
        })
      }
    },

    // 下一个单词
    nextWord() {
      if (this.reviewMode) {
        this.nextWordInReview()
      } else if (this.currentIndex < this.words.length - 1) {
        this.currentIndex++
        this.loadCurrentWord()
      } else {
        const correctCount = this.learnedWords.filter(word => word.isCorrect).length
        let content = `您已完成学习！\n学习了 ${this.words.length} 个单词\n答对 ${correctCount} 题`
        
        if (this.todayLearnedCount < this.dailyTarget) {
          content += `\n今日已学 ${this.todayLearnedCount}/${this.dailyTarget}`
        }
        
        // 学习完成时同步数据
        this.syncLearningData()
        
        uni.showModal({
          title: '学习完成',
          content: content,
          showCancel: false,
          success: () => {
            uni.navigateBack()
          }
        })
      }
    },

    // 重置状态
    resetState() {
      this.selectedIndex = -1
      this.showResult = false
      this.correctIndex = -1
    }
  }
}
</script>

<style scoped>
.study-page {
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

.today-progress, .review-mode {
  font-size: 24rpx;
  margin-top: 5rpx;
}

.today-progress {
  color: #4CD964;
}

.review-mode {
  color: #FF9500;
}

.data-source {
  position: absolute;
  top: 40rpx;
  right: 30rpx;
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-weight: bold;
}

.data-source.cloud {
  background: #4CD964;
  color: white;
}

.data-source.mock {
  background: #FF9500;
  color: white;
}

.word-card {
  margin: 30rpx;
  padding: 40rpx 30rpx;
  background: #FFFFFF;
  border-radius: 20rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
}

.word-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.word-text {
  font-size: 52rpx;
  font-weight: 700;
  color: #333;
}

.sound-btn {
  background: #F8F8F8;
  border: none;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sound-icon {
  font-size: 36rpx;
}

.phonetic {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 40rpx;
  font-style: italic;
}

.example-section {
  padding: 30rpx;
  background: #F8F8F8;
  border-radius: 12rpx;
  margin-bottom: 40rpx;
}

.example-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1.6;
}

.options-section {
  margin-bottom: 30rpx;
}

.section-title {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.option-btn {
  padding: 30rpx;
  background: #F8F8F8;
  border: 2rpx solid #E0E0E0;
  border-radius: 12rpx;
  font-size: 30rpx;
  color: #333;
  text-align: left;
  transition: all 0.3s ease;
}

.option-btn.selected {
  border-color: #007AFF;
  background: #E6F2FF;
}

.option-btn.correct {
  border-color: #4CD964;
  background: #E8F5E8;
}

.option-btn.wrong {
  border-color: #FF3B30;
  background: #FFE6E6;
}

.option-text {
  color: inherit;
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

.correct-definition {
  display: block;
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}

.selected-definition {
  display: block;
  font-size: 26rpx;
  color: #FF3B30;
  margin-top: 10rpx;
}

.action-buttons {
  margin-top: 20rpx;
}

.action-btn {
  width: 100%;
  height: 100rpx;
  border: none;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: 600;
}

.next-btn {
  background: #007AFF;
  color: #FFFFFF;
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

.test-btn {
  background: #34C759;
  color: #FFFFFF;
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

.debug-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.9);
  color: white;
  padding: 20rpx;
  font-size: 22rpx;
  max-height: 40vh;
  overflow-y: auto;
}

.debug-title {
  display: block;
  font-size: 26rpx;
  font-weight: bold;
  margin-bottom: 15rpx;
  color: #4CD964;
}

.debug-item {
  display: block;
  margin-bottom: 8rpx;
  word-break: break-all;
}

.debug-toggle {
  background: #666;
  color: white;
  border: none;
  padding: 10rpx 20rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  margin-top: 10rpx;
}
</style>