import { createStore } from 'vuex'
import UserService from '@/services/userService'

export default createStore({
  state() {
    return {
      currentUser: null,
      userData: UserService.getDefaultUserData(),
      theme: 'light',
      currentCategory: 'cet4',
      loading: false,
      masteredWords: []
    }
  },

  mutations: {
    initTheme(state, theme) {
      state.theme = theme || 'light'
      state.userData.theme = theme || 'light'
    },
    
    initLearnedWords(state, words) {
      state.userData.learnedWords = words || []
      if (words && words.length > 0) {
        const today = new Date().toDateString()
        const todayWords = words.filter(word => {
          const learnedDate = new Date(word.learnedAt).toDateString()
          return learnedDate === today
        })
        state.userData.dailyProgress.learned = todayWords.length
      } else {
        state.userData.dailyProgress.learned = 0
      }
    },
    
    initWordBook(state, wordBook) {
      state.userData.wordBook = wordBook || []
    },
    
    initCurrentCategory(state, category) {
      state.currentCategory = category || 'cet4'
      state.userData.currentCategory = category || 'cet4'
    },
    
    initLearningHistory(state, history) {
      state.userData.learningHistory = history || []
    },

    SET_USER_DATA(state, userData) {
      state.userData = { ...UserService.getDefaultUserData(), ...userData }
      const mastered = uni.getStorageSync('masteredWords') || []
      state.masteredWords = mastered
    },
    
    SET_CURRENT_USER(state, user) {
      state.currentUser = user
    },
    
    UPDATE_LEARNED_WORDS(state, learnedWords) {
      state.userData.learnedWords = learnedWords
      state.userData.dailyProgress.learned = learnedWords.length
    },
    
    UPDATE_WORD_BOOK(state, wordBook) {
      state.userData.wordBook = wordBook
    },
    
    UPDATE_MASTERED_WORDS(state, words) {
      state.masteredWords = words
      uni.setStorageSync('masteredWords', words)
    },
    
    ADD_MASTERED_WORD(state, word) {
      if (!state.masteredWords.some(w => w.word === word.word)) {
        state.masteredWords.push(word)
        uni.setStorageSync('masteredWords', state.masteredWords)
      }
    },
    
    SET_THEME(state, theme) {
      state.theme = theme
      state.userData.theme = theme
    },
    
    SET_CURRENT_CATEGORY(state, category) {
      state.currentCategory = category
      state.userData.currentCategory = category
    },
    
    SET_LOADING(state, loading) {
      state.loading = loading
    },
    
    RESET_USER_DATA(state) {
      state.userData = UserService.getDefaultUserData()
      state.masteredWords = []
      uni.removeStorageSync('masteredWords')
    }
  },

  actions: {

    async initializeApp({ commit, dispatch }) {
      try {
        commit('SET_LOADING', true)
        const theme = uni.getStorageSync('theme')
        const currentCategory = uni.getStorageSync('currentCategory')
        const learnedWords = uni.getStorageSync('learnedWords')
        const wordBook = uni.getStorageSync('wordBook')
        const learningHistory = uni.getStorageSync('learningHistory')
        const userSettings = uni.getStorageSync('userSettings')

        if (theme) commit('initTheme', theme)
        if (currentCategory) commit('initCurrentCategory', currentCategory)
        if (learnedWords) commit('initLearnedWords', learnedWords)
        if (wordBook) commit('initWordBook', wordBook)
        if (learningHistory) commit('initLearningHistory', learningHistory)
        
        if (userSettings) {
          if (userSettings.currentWordbook) {
            commit('initCurrentCategory', userSettings.currentWordbook.id)
          }
          if (userSettings.dailyTarget) {
            commit('SET_USER_DATA', {
              ...this.state.userData,
              dailyProgress: {
                ...this.state.userData.dailyProgress,
                target: userSettings.dailyTarget
              }
            })
          }
        }
        
      } catch (error) {
        console.error('初始化应用数据失败:', error)
      } finally {
        commit('SET_LOADING', false)
      }
    },

    async initUserData({ commit, state }) {
      if (!state.currentUser) return
      commit('SET_LOADING', true)
      try {
        const userData = UserService.getCurrentUserData()
        commit('SET_USER_DATA', userData)
        commit('SET_THEME', userData.theme || 'light')
        commit('SET_CURRENT_CATEGORY', userData.currentCategory || 'cet4')
      } finally {
        commit('SET_LOADING', false)
      }
    },

    async saveLearningProgress({ commit }, { wordData, isKnown }) {
      const ok = UserService.updateLearningProgress(wordData, isKnown)
      if (!ok) return false
      const fresh = UserService.getCurrentUserData()
      commit('UPDATE_LEARNED_WORDS', fresh.learnedWords)
      commit('SET_USER_DATA', fresh)
      return true
    },

    async addToWordBook({ commit }, wordData) {
      const ok = UserService.addToWordBook(wordData)
      if (ok) {
        const freshData = UserService.getCurrentUserData()
        commit('UPDATE_WORD_BOOK', freshData.wordBook || [])
        return true
      }
      return false
    },

    async removeFromWordBook({ commit }, word) {
      const ok = UserService.removeFromWordBook(word)
      if (ok) {
        const freshData = UserService.getCurrentUserData()
        commit('UPDATE_WORD_BOOK', freshData.wordBook || [])
        return true
      }
      return false
    },

    async loadUserData({ commit, state }) {
      if (!state.currentUser) return
      commit('SET_LOADING', true)
      try {
        const userData = UserService.getCurrentUserData()
        commit('SET_USER_DATA', userData)
      } finally {
        commit('SET_LOADING', false)
      }
    },

    async setTheme({ commit }, theme) {
      commit('SET_THEME', theme)
      const userData = UserService.getCurrentUserData()
      userData.theme = theme
      await UserService.saveUserData(userData)
      uni.setStorageSync('theme', theme)
    },

    async setCurrentCategory({ commit }, category) {
      commit('SET_CURRENT_CATEGORY', category)
      const userData = UserService.getCurrentUserData()
      userData.currentCategory = category
      await UserService.saveUserData(userData)
      uni.setStorageSync('currentCategory', category)
    },

    async login({ commit, dispatch }, user) {
      commit('SET_CURRENT_USER', user)
      await dispatch('initUserData')
    },

    logout({ commit }) {
      commit('SET_CURRENT_USER', null)
      commit('RESET_USER_DATA')
    },

    async resetUserData({ dispatch }) {
      const ok = UserService.resetUserData()
      if (ok) await dispatch('loadUserData')
      return ok
    },

    async updateMasteredWords({ commit, state }, words) {
      const newMasteredWords = [...state.masteredWords, ...words]
      commit('UPDATE_MASTERED_WORDS', newMasteredWords)
      return true
    },
    
    async clearMasteredWords({ commit }) {
      commit('UPDATE_MASTERED_WORDS', [])
      return true
    }
  },

  getters: {
    dailyProgress: state => state.userData.dailyProgress || { learned: 0, target: 10 },
    learnedWords: state => state.userData.learnedWords || [],
    wordBook: state => state.userData.wordBook || [],
    learningHistory: state => state.userData.learningHistory || [],
    userStats: state => state.userData.stats || {},
    userSettings: state => state.userData.settings || { dailyTarget: 10, notification: true, autoPlaySound: true },
    
    reviewWords: (state) => {
      const learnedWords = state.userData.learnedWords || []
      const masteredWords = state.masteredWords || []
      return learnedWords.filter(word => 
        !masteredWords.some(mastered => mastered.word === word.word)
      )
    },
    
    masteredWords: (state) => state.masteredWords || [],
    
    canStartReview: state => {
      const learnedWords = state.userData.learnedWords || []
      const masteredWords = state.masteredWords || []
      const reviewWords = learnedWords.filter(word => 
        !masteredWords.some(mastered => mastered.word === word.word)
      )
      return reviewWords.length > 0
    },
    
    isDailyTargetCompleted: state => {
      const p = state.userData.dailyProgress || { learned: 0, target: 10 }
      return p.learned >= p.target
    },
    
    learningProgressPercent: state => {
      const p = state.userData.dailyProgress || { learned: 0, target: 10 }
      return Math.min(100, Math.round((p.learned / p.target) * 100))
    },
    
    todayLearnedCount: state => {
      const today = new Date().toDateString()
      const learnedWords = state.userData.learnedWords || []
      const todayWords = learnedWords.filter(word => {
        const learnedDate = new Date(word.learnedAt).toDateString()
        return learnedDate === today
      })
      return todayWords.length
    }
  }
})