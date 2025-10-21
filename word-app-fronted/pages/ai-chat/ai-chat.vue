<template>
  <view class="ai-chat-page">
    <!-- 顶部导航 -->
    <view class="chat-header">
      <text class="header-title">AI英语助手</text>
      <text class="header-subtitle">基于GPT的智能英语学习助手</text>
    </view>

    <!-- 聊天区域 -->
    <scroll-view class="chat-container" scroll-y :scroll-top="scrollTop">
      <view class="message-list">
        <view 
          v-for="(message, index) in messages" 
          :key="index"
          :class="['message-item', message.role === 'user' ? 'user-message' : 'ai-message']"
        >
          <view class="message-avatar">
            <text v-if="message.role === 'user'">👤</text>
            <text v-else>🤖</text>
          </view>
          <view class="message-content">
            <text class="message-text">{{ message.content }}</text>
            <text class="message-time" v-if="message.time">{{ message.time }}</text>
          </view>
        </view>
        
        <!-- 加载状态 -->
        <view class="message-item ai-message" v-if="loading">
          <view class="message-avatar">🤖</view>
          <view class="message-content">
            <view class="loading-dots">
              <text>.</text>
              <text>.</text>
              <text>.</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 输入区域 -->
    <view class="input-section">
      <view class="input-container">
        <input 
          class="chat-input" 
          v-model="userInput" 
          placeholder="输入你的英语问题..."
          :disabled="loading"
          @confirm="sendMessage"
        />
        <button class="send-btn" @click="sendMessage" :disabled="!userInput.trim() || loading">
          <text class="send-icon">📤</text>
        </button>
      </view>
      
      <!-- 快捷提问按钮 -->
      <view class="quick-questions">
        <text class="quick-title">快捷提问：</text>
        <view class="quick-buttons">
          <button 
            v-for="(question, index) in quickQuestions" 
            :key="index"
            class="quick-btn"
            @click="selectQuickQuestion(question)"
            :disabled="loading"
          >
            <text class="quick-text">{{ question }}</text>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      messages: [
        {
          role: 'ai',
          content: '你好！我是你的英语学习助手，可以帮你解答英语问题、解释单词、分析句子结构等。有什么我可以帮你的吗？',
          time: this.getCurrentTime()
        }
      ],
      userInput: '',
      loading: false,
      scrollTop: 0,
      quickQuestions: [
        '解释单词 "abandon"',
        '分析这个句子结构',
        '帮我练习英语口语',
        '推荐英语学习方法'
      ]
    }
  },
  methods: {
    async sendMessage() {
      if (!this.userInput.trim() || this.loading) return
      
      const userMessage = {
        role: 'user',
        content: this.userInput.trim(),
        time: this.getCurrentTime()
      }
      
      this.messages.push(userMessage)
      this.userInput = ''
      this.loading = true
      
      // 滚动到底部
      this.$nextTick(() => {
        this.scrollToBottom()
      })
      
      try {
        // 调用AI API
        const aiResponse = await this.callCloudAI(userMessage.content)
        
        this.messages.push({
          role: 'ai',
          content: aiResponse,
          time: this.getCurrentTime()
        })
      } catch (error) {
        console.error('AI请求失败:', error)
        this.messages.push({
          role: 'ai',
          content: '抱歉，我现在无法处理你的请求。请检查网络连接或稍后重试。',
          time: this.getCurrentTime()
        })
      } finally {
        this.loading = false
        this.$nextTick(() => {
          this.scrollToBottom()
        })
      }
    },
    
    async callCloudAI(userMessage) {
      try {
        console.log('开始调用通义千问云函数...', userMessage);
        
        // 调用 qwen-chat 云函数
        const result = await uniCloud.callFunction({
          name: 'qwen-chat', // 确保云函数名一致
          data: {
            message: userMessage
          }
        });
        
        console.log('通义千问云函数响应:', result);
        
        if (result.result && result.result.code === 0) {
          return result.result.data;
        } else {
          throw new Error(result.result?.msg || '通义千问API调用失败');
        }
      } catch (error) {
        console.error('调用通义千问云函数失败:', error);
        // 失败时使用模拟响应作为后备
        const fallbackResponse = await this.getMockAIResponse(userMessage);
        return fallbackResponse;
      }
    },
    
    async getMockAIResponse(userMessage) {
      // 模拟API延迟
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
      
      // 模拟AI响应逻辑
      const lowerMessage = userMessage.toLowerCase()
      
      if (lowerMessage.includes('abandon')) {
        return '单词 "abandon" 的意思是放弃、抛弃。\n\n词性：动词\n发音：/əˈbændən/\n\n例句：\n1. They had to abandon the sinking ship.（他们不得不放弃正在沉没的船只。）\n2. Never abandon your dreams.（永远不要放弃你的梦想。）\n\n同义词：give up, desert, leave\n反义词：keep, maintain, continue'
      } else if (lowerMessage.includes('句子结构')) {
        return '英语句子的基本结构通常是：主语 + 谓语 + 宾语。\n\n例如：\n- I study English.（我学习英语。）\n- She reads books.（她读书。）\n\n更复杂的句子可能包含定语、状语等成分。\n\n如果你有具体的句子需要分析，请提供给我，我会详细为你解析。'
      } else if (lowerMessage.includes('口语') || lowerMessage.includes('练习')) {
        return '提高英语口语的好方法：\n\n1. 每天坚持练习，哪怕只有15分钟\n2. 模仿母语者的发音和语调\n3. 录制自己的声音进行对比\n4. 找语言交换伙伴练习\n5. 观看英语电影和剧集\n6. 不要害怕犯错，大胆开口\n\n你想练习哪个话题的对话呢？我可以模拟对话场景。'
      } else if (lowerMessage.includes('学习方法')) {
        return '有效的英语学习方法：\n\n1. 沉浸式学习：多听英语播客、看英语视频\n2. 系统性学习：按照词汇、语法、听力、口语分块学习\n3. 实践应用：找机会实际使用英语\n4. 制定计划：设定明确的学习目标和时间表\n5. 多样化学习：结合阅读、听力、写作、口语练习\n6. 定期复习：巩固已学知识\n\n你目前在学习中遇到什么具体困难吗？'
      } else {
        return `关于"${userMessage}"，这是一个很好的问题！作为AI英语助手，我可以帮你：\n\n1. 解释单词的含义和用法\n2. 分析句子结构和语法\n3. 提供英语学习建议\n4. 模拟英语对话练习\n5. 推荐学习资源\n\n请告诉我你具体想了解什么，我会尽力帮助你！`
      }
    },
    
    selectQuickQuestion(question) {
      this.userInput = question
    },
    
    scrollToBottom() {
      this.scrollTop = 99999 // 设置一个足够大的值确保滚动到底部
    },
    
    getCurrentTime() {
      const now = new Date()
      return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    }
  }
}
</script>

<style scoped>
.ai-chat-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #F5F5F5;
}

.chat-header {
  padding: 40rpx 30rpx 20rpx;
  background: #FFFFFF;
  border-bottom: 1rpx solid #E0E0E0;
}

.header-title {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #333;
  text-align: center;
  margin-bottom: 10rpx;
}

.header-subtitle {
  display: block;
  font-size: 24rpx;
  color: #666;
  text-align: center;
}

.chat-container {
  flex: 1;
  padding: 20rpx;
}

.message-list {
  padding-bottom: 20rpx;
}

.message-item {
  display: flex;
  margin-bottom: 30rpx;
}

.user-message {
  justify-content: flex-end;
}

.ai-message {
  justify-content: flex-start;
}

.message-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  margin: 0 20rpx;
}

.user-message .message-avatar {
  background: #007AFF;
  order: 2;
}

.ai-message .message-avatar {
  background: #4CD964;
  order: 1;
}

.message-content {
  max-width: 70%;
  padding: 20rpx;
  border-radius: 20rpx;
  position: relative;
}

.user-message .message-content {
  background: #007AFF;
  color: #FFFFFF;
  order: 1;
}

.ai-message .message-content {
  background: #FFFFFF;
  color: #333;
  order: 2;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.message-text {
  display: block;
  font-size: 28rpx;
  line-height: 1.5;
}

.message-time {
  display: block;
  font-size: 22rpx;
  color: #999;
  margin-top: 10rpx;
  text-align: right;
}

.loading-dots {
  display: flex;
  gap: 5rpx;
}

.loading-dots text {
  font-size: 32rpx;
  animation: blink 1.4s infinite both;
}

.loading-dots text:nth-child(2) {
  animation-delay: 0.2s;
}

.loading-dots text:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes blink {
  0%, 80%, 100% {
    opacity: 0;
  }
  40% {
    opacity: 1;
  }
}

.input-section {
  padding: 20rpx;
  background: #FFFFFF;
  border-top: 1rpx solid #E0E0E0;
}

.input-container {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.chat-input {
  flex: 1;
  height: 80rpx;
  border: 2rpx solid #E0E0E0;
  border-radius: 40rpx;
  padding: 0 30rpx;
  font-size: 28rpx;
  background: #F8F8F8;
}

.send-btn {
  width: 80rpx;
  height: 80rpx;
  border: none;
  border-radius: 50%;
  background: #007AFF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn:disabled {
  background: #CCCCCC;
}

.send-icon {
  font-size: 32rpx;
}

.quick-questions {
  margin-top: 20rpx;
}

.quick-title {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 15rpx;
}

.quick-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.quick-btn {
  padding: 15rpx 25rpx;
  border: 1rpx solid #007AFF;
  border-radius: 25rpx;
  background: transparent;
  font-size: 24rpx;
  color: #007AFF;
}

.quick-btn:disabled {
  border-color: #CCCCCC;
  color: #CCCCCC;
}

.quick-text {
  color: inherit;
}
</style>
