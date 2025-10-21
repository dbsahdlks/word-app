<template>
  <view class="word-card common-card">
    <!-- 单词和发音按钮 -->
    <view class="word-header">
      <text class="word">{{ word.word }}</text>
      <!-- 发音按钮（点击调用Web Speech API） -->
      <button 
        class="sound-btn" 
        @click="handlePronounce"
        :disabled="!word.word"
      >
        <uni-icon type="sound" size="28" color="#666"></uni-icon>
      </button>
    </view>

    <!-- 音标 -->
    <view class="phonetic" v-if="word.phonetic">
      /{{ word.phonetic }}/
    </view>

    <!-- 词义（支持多个释义） -->
    <view class="meaning">
      <view class="meaning-item" v-for="(item, index) in word.meaning" :key="index">
        <text class="part-of-speech">{{ item.part }} </text>
        <text class="definition">{{ item.def }}</text>
      </view>
    </view>

    <!-- 操作按钮（仅在单词本中显示删除按钮） -->
    <view class="word-actions" v-if="showDelete">
      <button 
        class="delete-btn" 
        @click="handleDelete"
      >
        删除
      </button>
    </view>
  </view>
</template>

<script>
// 引入发音工具
import { pronounceWord } from '../../common/utils/speech.js'

export default {
  props: {
    // 单词数据（必传）
    word: {
      type: Object,
      required: true,
      default: () => ({
        word: '',
        phonetic: '',
        meaning: []
      })
    },
    // 是否显示删除按钮（单词本专用）
    showDelete: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    // 单词发音
    handlePronounce() {
      if (this.word.word) {
        pronounceWord(this.word.word)
      }
    },
    // 点击删除按钮（向父组件传递事件）
    handleDelete() {
      this.$emit('delete-word', this.word)
    }
  }
}
</script>

<style scoped>
.word-card {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.word-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.word {
  font-size: 36rpx;
  font-weight: bold;
  color: var(--text-color);
}

.sound-btn {
  width: 60rpx;
  height: 60rpx;
  padding: 0;
  background: transparent;
  border: none;
}

.phonetic {
  font-size: 26rpx;
  color: var(--text-secondary-color);
  font-style: italic;
}

.meaning {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  margin-top: 10rpx;
}

.meaning-item {
  font-size: 28rpx;
  line-height: 40rpx;
}

.part-of-speech {
  color: var(--primary-color);
  font-weight: 500;
  margin-right: 10rpx;
}

.definition {
  color: var(--text-color);
}

.word-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10rpx;
}

.delete-btn {
  background-color: var(--error);
  color: #fff;
  padding: 0 20rpx;
  height: 60rpx;
  line-height: 60rpx;
  font-size: 24rpx;
  border-radius: $border-radius;
}
</style>