<template>
  <!-- 完全保留原有的模板部分 -->
  <view class="register-page">
    <view class="register-container common-card card-hover">
      <view class="title">用户注册</view>
      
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
          <uni-icons type="email" size="28" color="#666"></uni-icons>
          <input 
            type="text" 
            v-model="email" 
            placeholder="请输入邮箱"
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
        
        <view class="input-item common-card">
          <uni-icons type="locked" size="28" color="#666"></uni-icons>
          <input 
            type="password" 
            v-model="confirmPassword" 
            placeholder="请确认密码"
            class="input-text"
          />
        </view>
      </view>
      
      <button class="register-btn common-card card-hover" @click="handleRegister" :disabled="loading">
        {{ loading ? '注册中...' : '注册' }}
      </button>
      
      <view class="login-link">
        <text>已有账号？</text>
        <text class="link" @click="goToLogin">立即登录</text>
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
      email: '',
      password: '',
      confirmPassword: '',
      loading: false
    }
  },
  
  methods: {
    async handleRegister() {
      if (this.loading) return
      
      if (!this.username.trim()) {
        return uni.showToast({
          title: '请输入用户名',
          icon: 'none'
        })
      }
      
      if (!this.email.trim()) {
		return uni.showToast({
          title: '请输入邮箱',
          icon: 'none'
        })
      }
      
      if (!this.validateEmail(this.email)) {
        return uni.showToast({
          title: '请输入正确的邮箱格式',
          icon: 'none'
        })
    
      }
      
      if (!this.password.trim()) {
        return uni.showToast({
          title: '请输入密码',
          icon: 'none'
        })
    
      }
      
      if (this.password.length < 6) {
        uni.showToast({
          title: '密码至少6位',
          icon: 'none'
        })
        return
      }
      
	  if (!this.confirmPassword || this.confirmPassword.trim() === '') {
	          return uni.showToast({
	            title: '请确认密码',
	            icon: 'none'
	          })
	  }
	  
      if (this.password !== this.confirmPassword) {
        return uni.showToast({
          title: '两次密码不一致',
          icon: 'none'
        })
      }
      
      this.loading = true
      
      try {
        // 调用新的注册API
        const result = await UserService.register({
          username: this.username,
          email: this.email,
          password: this.password
        })
        
        uni.showToast({
          title: '注册成功',
          icon: 'success'
        })
        
        // 注册成功后自动登录并跳转到首页
        setTimeout(() => {
          uni.switchTab({
            url: '/pages/home/home'
          })
        }, 1500)
        
      } catch (error) {
        console.error('注册失败:', error)
        uni.showToast({
          title: error.message || '注册失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    validateEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    },
    
    goToLogin() {
      uni.redirectTo({
        url: '/pages/login/login'
      })
    }
  }
}
</script>

<style scoped>
/* 完全保留原有的样式部分 */
/* 淡蓝色渐变背景 */
.register-page {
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
  .register-page {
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

/* 注册容器 */
.register-container {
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

/* 注册按钮 */
.register-btn {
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

.register-btn:active {
  transform: translateY(-4rpx);
  box-shadow: 0 12rpx 40rpx rgba(111, 168, 255, 0.3);
}

.register-btn:disabled {
  background: rgba(111, 168, 255, 0.5);
  transform: none;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
}

.login-link {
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