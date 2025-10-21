import request from './request.js'

class ApiService {
  // 用户认证 - 确认存在
  static async login(credentials) {
    return await request.post('/auth/login', credentials)
  }

  static async register(userData) {
    return await request.post('/auth/register', userData)
  }

  // 用户信息 - 根据 users.js
  static async getCurrentUser() {
    return await request.get('/users/profile')
  }

  static async updateUserProfile(profileData) {
    return await request.put('/users/profile', profileData)
  }

  static async getUserStats() {
    return await request.get('/users/stats')
  }

  // 学习相关 - 根据 study.js
  static async getStudyPlan(wordbookId) {
    return await request.get(`/study/plan/${wordbookId}`)
  }

  static async createStudySession(sessionData) {
    return await request.post('/study/session', sessionData)
  }

  static async submitStudyResult(resultData) {
    return await request.post('/study/result', resultData)
  }

  // 单词本和单词管理 - 根据 words.js
  static async getWordBooks() {
    return await request.get('/words/wordbooks')
  }

  static async getWordBookWords(wordbookId, page = 1, limit = 20) {
    return await request.get(`/words/wordbooks/${wordbookId}/words`, { 
      page, 
      limit 
    })
  }

  static async searchWords(query, limit = 10) {
    return await request.get('/words/search', { 
      q: query, 
      limit 
    })
  }
}

export default ApiService