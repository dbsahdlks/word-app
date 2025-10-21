import ApiService from './apiService.js'

class UserService {
  // 用户登录
  static async login(credentials) {
    try {
      const response = await ApiService.login(credentials)
      
      // 保存 token 和用户信息到本地
      if (response.token && response.user) {
        uni.setStorageSync('token', response.token)
        uni.setStorageSync('currentUser', response.user)
      }
      
      return response
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }
  
  // 用户注册
  static async register(userData) {
    try {
      const response = await ApiService.register(userData)
      
      // 保存 token 和用户信息到本地
      if (response.token && response.user) {
        uni.setStorageSync('token', response.token)
        uni.setStorageSync('currentUser', response.user)
      }
      
      return response
    } catch (error) {
      console.error('注册失败:', error)
      throw error
    }
  }

  // 用户退出登录
  static logout() {
    uni.removeStorageSync('token')
    uni.removeStorageSync('currentUser')
    uni.removeStorageSync('users') // 清除本地用户数据
  }

  // 检查是否已登录
  static isLoggedIn() {
    return !!uni.getStorageSync('token')
  }

  // 获取当前登录用户
  static getCurrentUser() {
    return uni.getStorageSync('currentUser')
  }


  // 获取当前用户数据
  static async getCurrentUserData() {
    try {
      const token = uni.getStorageSync('token')
      if (!token) {
        return this.getDefaultUserData()
      }

      // 从后端API获取用户数据
      const response = await ApiService.getCurrentUser()
      return response.user
    } catch (error) {
      console.error('获取用户数据失败:', error)
      return this.getDefaultUserData()
    }
  }

  // 更新学习进度 - 适配新的学习结果接口
  static async updateLearningProgress(wordData, isKnown, wordbookId = 1, sessionId = null) {
    try {
      const resultData = {
        wordId: wordData.id || wordData.word_id,
        wordbookId: wordbookId,
        isCorrect: isKnown,
        sessionId: sessionId
      }

      const response = await ApiService.submitStudyResult(resultData)
      
      // 同时更新本地缓存
      await this._updateLocalLearningProgress(wordData, isKnown)
      
      return response
    } catch (error) {
      console.error('更新学习进度失败:', error)
      return this._updateLocalLearningProgress(wordData, isKnown)
    }
  }

  // 获取学习计划
  static async getStudyPlan(wordbookId = 1) {
    try {
      const response = await ApiService.getStudyPlan(wordbookId)
      return response
    } catch (error) {
      console.error('获取学习计划失败:', error)
      return {
        wordbook: { id: wordbookId, name: '默认单词本' },
        newWords: [],
        reviewWords: [],
        dailyStats: {
          newWordsCount: 0,
          reviewWordsCount: 0,
          dailyGoal: 10
        }
      }
    }
  }

  // 创建学习会话
  static async createStudySession(wordbookId = 1, sessionType = 'learning') {
    try {
      const response = await ApiService.createStudySession({
        wordbookId: wordbookId,
        sessionType: sessionType
      })
      return response.sessionId
    } catch (error) {
      console.error('创建学习会话失败:', error)
      return Date.now() // 返回时间戳作为降级方案
    }
  }

  // 获取单词本列表
  static async getWordBooks() {
    try {
      const response = await ApiService.getWordBooks()
      return response
    } catch (error) {
      console.error('获取单词本列表失败:', error)
      return []
    }
  }

  // 获取单词本单词
  static async getWordBookWords(wordbookId, page = 1, limit = 20) {
    try {
      const response = await ApiService.getWordBookWords(wordbookId, page, limit)
      return response
    } catch (error) {
      console.error('获取单词本单词失败:', error)
      return {
        wordbook: { id: wordbookId, name: '默认单词本' },
        words: [],
        pagination: {
          page: page,
          limit: limit,
          total: 0,
          totalPages: 0
        }
      }
    }
  }

  // 搜索单词
  static async searchWords(query, limit = 10) {
    try {
      const response = await ApiService.searchWords(query, limit)
      return response
    } catch (error) {
      console.error('搜索单词失败:', error)
      return []
    }
  }

  // 获取学习统计
  static async getLearningStats() {
    try {
      const response = await ApiService.getUserStats()
      return response
    } catch (error) {
      console.error('获取学习统计失败:', error)
      const userData = this._getLocalUserData()
      return userData.stats || this.getDefaultUserData().stats
    }
  }

  // 更新用户设置
  static async updateUserSettings(settings) {
    try {
      const response = await ApiService.updateUserProfile(settings)
      return response
    } catch (error) {
      console.error('更新用户设置失败:', error)
      return false
    }
  }

  /* ******** 本地存储降级方法 ******** */
  static _updateLocalLearningProgress(wordData, isKnown) {
    const userData = this._getLocalUserData()

    if (!userData.learnedWords) userData.learnedWords = []
    if (!userData.stats) userData.stats = this.getDefaultUserData().stats
    if (!userData.dailyProgress) userData.dailyProgress = this.getDefaultUserData().dailyProgress

    const existingIndex = userData.learnedWords.findIndex(w => w.word === wordData.word)
    
    if (existingIndex >= 0) {
      userData.learnedWords[existingIndex] = {
        ...userData.learnedWords[existingIndex],
        isKnown,
        learnedAt: new Date().toISOString()
      }
    } else {
      userData.learnedWords.push({
        ...wordData,
        isKnown,
        learnedAt: new Date().toISOString()
      })
    }

    const today = new Date().toDateString()
    const todayWords = userData.learnedWords.filter(w => {
      const learnedDate = new Date(w.learnedAt).toDateString()
      return learnedDate === today
    })
    
    userData.dailyProgress.learned = todayWords.length
    userData.dailyProgress.lastStudyDate = today

    userData.stats.totalLearned = userData.learnedWords.length
    userData.stats.learningCount = userData.learnedWords.filter(w => w.isKnown).length

    return this._saveLocalUserData(userData)
  }

  static _getLocalUserData() {
    const currentUser = uni.getStorageSync('currentUser')
    if (!currentUser) return this.getDefaultUserData()

    const users = uni.getStorageSync('users') || {}
    const userData = users[currentUser.username]

    if (!userData) {
      const defaultData = this.getDefaultUserData()
      this._saveLocalUserData(defaultData)
      return defaultData
    }
    return userData
  }

  static _saveLocalUserData(userData) {
    const currentUser = uni.getStorageSync('currentUser')
    if (!currentUser) return false

    const users = uni.getStorageSync('users') || {}
    users[currentUser.username] = {
      ...this.getDefaultUserData(),
      ...userData
    }
    try {
      uni.setStorageSync('users', users)
      return true
    } catch (e) {
      console.error('保存本地用户数据失败:', e)
      return false
    }
  }

  // 默认用户数据结构
  static getDefaultUserData() {
    return {
      learnedWords: [],
      wordBook: [],
      learningHistory: [],
      stats: {
        total_words_learned: 0,
        today_learned: 0,
        current_streak: 0,
        weekly_progress: []
      },
      dailyProgress: {
        learned: 0,
        target: 20,
        lastStudyDate: new Date().toDateString()
      },
      currentCategory: 'cet4',
      theme: 'light',
      settings: {
        daily_goal: 20,
        notification: true,
        autoPlaySound: true
      }
    }
  }
}

export default UserService