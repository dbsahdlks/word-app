<template>
  <div :class="theme">
    <!-- uni-app 会自动管理页面 -->
    
    <!-- 隐藏的重置按钮（开发用） -->
    <view class="reset-area" @longpress="showResetOptions" v-if="isDev">
      <text>长按重置数据</text>
    </view>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'
import './common/styles/common.scss'

export default {
  data() {
    return {
      isDev: true, // 开发模式下显示重置按钮
      uniCloudInitialized: false // 标记uniCloud是否初始化
    }
  },
  
  async onLaunch() {
    console.log('App onLaunch')
    
    // 第一步：初始化uniCloud和登录
    await this.initUniCloud()
    
    // 第二步：初始化应用数据
    this.initAppData()
    
    // 第三步：检查登录状态和路由
    this.checkAppStatus()
  },
  
  computed: {
    ...mapState(['theme'])
  },
  
  methods: {
    ...mapMutations([
      'initTheme', 'initLearnedWords', 'initWordBook', 'initCurrentCategory', 'initLearningHistory'
    ]),
    
    // 初始化uniCloud和匿名登录
    async initUniCloud() {
      console.log('开始初始化uniCloud...')
      
      try {
        // 检查uniCloud是否可用
        if (typeof uniCloud === 'undefined') {
          console.error('❌ uniCloud未定义，请检查项目配置')
          this.uniCloudInitialized = false
          return
        }
        
        console.log('✅ uniCloud对象可用')
        
		 // 检查当前运行平台
		    const platform = uni.getSystemInfoSync().platform
		    console.log('当前运行平台:', platform)
	
		// H5平台不支持 anonymousLogin，跳过登录
	    if (platform === 'h5' || process.env.NODE_ENV === 'development') {
	      console.log('⚠️ H5环境或开发环境，跳过匿名登录')
	      this.uniCloudInitialized = true
	      return
	    }
        // 尝试匿名登录
        console.log('尝试匿名登录...')
        const loginResult = await uniCloud.anonymousLogin()
        console.log('✅ 匿名登录成功:', loginResult)
        
        // 验证登录状态
        const userInfo = uniCloud.getCurrentUserInfo()
        console.log('当前用户信息:', userInfo)
        
        this.uniCloudInitialized = true
        console.log('✅ uniCloud初始化完成')
        
      } catch (error) {
        console.error('❌ uniCloud初始化失败:', error)
        this.uniCloudInitialized = false
        
        // 显示错误提示（开发阶段）
        if (this.isDev) {
          uni.showModal({
            title: 'uniCloud初始化失败',
            content: error.message || '未知错误',
            showCancel: false
          })
        }
      }
    },
    
    // 初始化应用数据
    initAppData() {
      console.log('初始化应用数据...')
      this.initTheme()
      this.initLearnedWords()
      this.initWordBook()
      this.initCurrentCategory()
      this.initLearningHistory()
      console.log('✅ 应用数据初始化完成')
    },
    
    // 检查应用状态
    checkAppStatus() {
      // 延迟执行登录检查，确保Vuex和路由已初始化
      setTimeout(() => {
        this.checkLoginStatus()
      }, 100)
      
      // 只有uniCloud初始化成功后才检查数据状态
      if (this.uniCloudInitialized) {
        this.checkDataStatus()
      } else {
        console.log('❌ uniCloud未初始化，跳过数据检查')
      }
    },
    
    // 检查登录状态
    checkLoginStatus() {
      const token = uni.getStorageSync('token') || this.$store.state.token
      const currentPage = this.getCurrentPageRoute()
      console.log('当前token:', token, '当前页面:', currentPage)
      
      if (!token) {
        console.log('未检测到token，跳转到登录页')
        if (currentPage !== 'pages/login/login') {
          uni.reLaunch({
            url: '/pages/login/login',
            success: () => {
              console.log('成功跳转到登录页')
            },
            fail: (err) => {
              console.error('跳转登录页失败：', err)
            }
          })
        }
      } else {
        console.log('检测到token，已登录状态')
        // 如果有token，确保跳转到首页
        if (currentPage === 'pages/login/login') {
          uni.switchTab({
            url: '/pages/home/home'
          })
        }
      }
    },
    
    // 获取当前页面路径
    getCurrentPageRoute() {
      const pages = getCurrentPages()
      if (pages.length === 0) return ''
      return pages[pages.length - 1].route || ''
    },

    // 新增：检查数据状态（替代原来的导入函数）
    async checkDataStatus() {
      if (!this.uniCloudInitialized) {
        console.error('❌ uniCloud未初始化，无法检查数据状态')
        return
      }
      
      try {
        console.log('检查数据库数据状态...')
        const db = uniCloud.database()
        
        // 检查单词数据是否存在
        const countRes = await db.collection('words').count()
        console.log(`数据库中有 ${countRes.total} 个单词`)
        
        if (countRes.total === 0) {
          console.warn('⚠️ 数据库中没有单词数据')
          // 可以在这里提示用户或采取其他措施
        } else {
          console.log('✅ 数据库单词数据正常')
        }
        
      } catch (error) {
        console.error('检查数据状态失败:', error)
      }
    },

    // 显示重置选项 - 简化版
    showResetOptions() {
      const options = ['检查数据状态', '清除学习记录']
      
      // 添加uniCloud状态检查选项
      if (this.isDev) {
        options.unshift('检查uniCloud状态')
      }
      
      uni.showActionSheet({
        itemList: options,
        success: (res) => {
          switch (res.tapIndex) {
            case 0:
              if (this.isDev && options[0] === '检查uniCloud状态') {
                this.checkUniCloudStatus()
              } else {
                this.checkDataStatus()
              }
              break
            case 1:
              if (this.isDev) {
                this.checkDataStatus()
              } else {
                this.clearLearningData()
              }
              break
            case 2:
              this.clearLearningData()
              break
          }
        }
      })
    },

    // 检查uniCloud状态
    async checkUniCloudStatus() {
      let status = {
        uniCloud: typeof uniCloud,
        database: typeof uniCloud?.database,
        initialized: this.uniCloudInitialized
      }
      
      try {
        const userInfo = uniCloud.getCurrentUserInfo()
        status.userInfo = userInfo
      } catch (e) {
        status.userError = e.message
      }
      
      try {
        const db = uniCloud.database()
        const test = await db.collection('words').limit(1).get()
        status.dbTest = '成功'
        status.dataCount = test.data ? test.data.length : 0
      } catch (e) {
        status.dbError = e.message
      }
      
      // 获取数据统计
      try {
        const db = uniCloud.database()
        const countRes = await db.collection('words').count()
        status.totalWords = countRes.total
      } catch (e) {
        status.countError = e.message
      }
      
      uni.showModal({
        title: 'uniCloud状态',
        content: JSON.stringify(status, null, 2),
        showCancel: false
      })
    },

    // 新增：清除学习数据（保留单词数据）
    clearLearningData() {
      uni.showModal({
        title: '确认清除',
        content: '这将清除您的学习进度和记录，但保留单词数据。确认继续吗？',
        success: (res) => {
          if (res.confirm) {
            try {
              // 清除学习相关数据
              uni.removeStorageSync('learnedWords')
              uni.removeStorageSync('learningHistory')
              uni.removeStorageSync('currentCategory')
              
              // 重置Vuex中的学习数据
              this.initLearnedWords()
              this.initLearningHistory()
              this.initCurrentCategory()
              
              uni.showToast({
                title: '学习数据已清除',
                icon: 'success'
              })
              console.log('学习数据已清除')
            } catch (error) {
              console.error('清除学习数据失败:', error)
              uni.showToast({
                title: '清除失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },

    // 删除以下不再需要的方法：
    // - autoImportLocalWords()
    // - forceReimportWords() 
    // - clearWordDatabase()
    // - clearImportMark()
    // - 原checkImportStatus()方法
  }
}
</script>

<style>
.dark {
  --bg-color: #1a1a1a;
  --card-bg-color: #2d2d2d;
  --text-color: #f5f5f5;
  --text-secondary-color: #bbbbbb;
  --border-color: #444444;
}
uni-page-body {
  background-color: var(--bg-color);
}

/* 隐藏的重置区域样式 */
.reset-area {
  position: fixed;
  bottom: 30rpx;
  right: 30rpx;
  background: rgba(0, 0, 0, 0.1);
  padding: 20rpx;
  border-radius: 15rpx;
  opacity: 0.3;
  font-size: 24rpx;
  color: #666;
}
</style>