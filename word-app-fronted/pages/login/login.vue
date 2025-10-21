<template>
  <!-- 完全保留原有的模板部分 -->
  <view class="login-page">
    <view class="login-container common-card card-hover">
      <view class="title">用户登录</view>
      
      <view class="input-group">
        <view class="input-item common-card">
          <uni-icons type="person" size="28" color="#666"></uni-icons>
          <input 
            type="text" 
            v-model="username" 
            placeholder="请输入用户名"
            class="input-text"
          />
        </view>
        
        <view class="input-item common-card">
          <uni-icons type="locked" size="28" color="#666"></uni-icons>
          <input 
            type="password" 
            v-model="password" 
            placeholder="请输入密码"
            class="input-text"
          />
        </view>
      </view>
      
      <button class="login-btn common-card card-hover" @click="handleLogin" :disabled="loading">
        {{ loading ? '登录中...' : '登录' }}
      </button>
      
      <view class="register-link">
        <text>还没有账号？</text>
        <text class="link" @click="goToRegister">立即注册</text>
      </view>
    </view>
  </view>
</template>

<script>
// 添加这行导入
import UserService from '@/services/userService.js'

export default {
  data() {
    return {
      username: '',
      password: '',
      loading: false
    }
  },
  
  onLoad() {
    // 检查是否已登录
    if (UserService.isLoggedIn()) {
      uni.switchTab({
        url: '/pages/home/home'
      })
    } else {
      // 自动填充上次登录的用户名（如果有）
      this.autoFillUsername()
    }
  },
  
  methods: {
    async handleLogin() {
      if (this.loading) return
      
      if (!this.username.trim()) {
        uni.showToast({
          title: '请输入用户名',
          icon: 'none'
        })
        return
      }
      
      if (!this.password.trim()) {
        uni.showToast({
          title: '请输入密码',
          icon: 'none'
        })
        return
      }
      
      this.loading = true
      
      try {
        // 调用新的登录API
        const result = await UserService.login({
          username: this.username,
          password: this.password
        })
        
        uni.showToast({
          title: '登录成功',
          icon: 'success'
        })
        
        // 更新登录历史（本地记录）
        this.updateLoginHistory(this.username)
        
        // 跳转到首页
        setTimeout(() => {
          uni.switchTab({
            url: '/pages/learn/learn',
            fail: (err) => {
              console.error('跳转首页失败:', err)
              uni.showToast({
                title: '跳转失败',
                icon: 'none'
              })
            }
          })
        }, 1500)
        
      } catch (error) {
        console.error('登录失败:', error)
        uni.showToast({
          title: error.message || '登录失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    // 保留本地登录历史记录功能
    updateLoginHistory(username) {
      let loginHistory = uni.getStorageSync('loginHistory') || []
      
      // 移除重复的用户名
      loginHistory = loginHistory.filter(user => user !== username)
      
      // 添加到历史记录开头
      loginHistory.unshift(username)
      
      // 只保留最近5个登录记录
      loginHistory = loginHistory.slice(0, 5)
      
      uni.setStorageSync('loginHistory', loginHistory)
    },
    
    goToRegister() {
      console.log('跳转到注册页面')
      uni.navigateTo({
        url: '/pages/register/register',
        success: () => {
          console.log('跳转注册页面成功')
        },
        fail: (err) => {
          console.error('跳转注册页面失败:', err)
          uni.showToast({
            title: '注册页面不存在',
            icon: 'none'
          })
        }
      })
    },
    
    // 自动填充上次登录的用户名
    autoFillUsername() {
      const loginHistory = uni.getStorageSync('loginHistory') || []
      if (loginHistory.length > 0) {
        this.username = loginHistory[0]
      }
    }
  }
}
</script>

<style scoped>
/* 完全保留原有的样式部分 */
/* 淡蓝色渐变背景 */
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
  padding: 30rpx;
  box-sizing: border-box;
}

/* 限制最大宽度，适应移动端 */
@media (min-width: 768px) {
  .login-page {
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

/* 登录容器 */
.login-container {
  width: 90%;
  max-width: 600rpx;
  padding: 80rpx 50rpx;
}

.title {
  font-size: 48rpx;
  font-weight: 800;
  text-align: center;
  margin-bottom: 80rpx;
  color: #333;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  text-shadow: 0 2rpx 4rpx rgba(0,0,0,0.1);
}

.input-group {
  margin-bottom: 80rpx;
}

.input-item {
  display: flex;
  align-items: center;
  padding: 30rpx 25rpx;
  margin-bottom: 30rpx;
  transition: all 0.3s ease;
}

.input-item:focus-within {
  transform: translateY(-2rpx);
  box-shadow: 0 12rpx 32rpx rgba(111, 168, 255, 0.15);
}

.input-text {
  flex: 1;
  height: 80rpx;
  font-size: 32rpx;
  margin-left: 30rpx;
  color: #555;
  background: transparent;
  border: none;
}

.input-text::placeholder {
  color: #999;
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
  border-radius: 32rpx;
  font-size: 36rpx;
  font-weight: 600;
  margin-bottom: 50rpx;
  border: none;
  transition: all 0.3s ease;
}

.login-btn:active {
  transform: translateY(-4rpx);
  box-shadow: 0 12rpx 40rpx rgba(111, 168, 255, 0.3);
}

.login-btn:disabled {
  background: rgba(111, 168, 255, 0.5);
  transform: none;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
}

.register-link {
  text-align: center;
  font-size: 28rpx;
  color: #666;
}

.link {
  color: rgba(111, 168, 255, 0.8);
  margin-left: 15rpx;
  font-weight: 500;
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