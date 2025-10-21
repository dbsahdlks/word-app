<template>
  <view class="progress-wrapper">
    <!-- 进度文本（当前/目标） -->
    <view class="progress-text">
      <text>今日进度: {{ current }}/{{ target }}</text>
      <text>{{ percent }}%</text>
    </view>
    <!-- 进度条 -->
    <view class="progress-container">
      <view 
        class="progress-fill" 
        :style="{ width: percent + '%' }"
      ></view>
    </view>
  </view>
</template>

<script>
export default {
  // 组件接受的外部参数
  props: {
    // 当前进度
    current: {
      type: Number,
      required: true,
      default: 0
    },
    // 目标进度
    target: {
      type: Number,
      required: true,
      default: 10
    }
  },
  computed: {
    // 计算进度百分比（最多100%）
    percent() {
      const percent = Math.round((this.current / this.target) * 100)
      return percent > 100 ? 100 : percent
    }
  }
}
</script>

<style scoped>
/* 组件样式已在全局样式中定义，此处仅补充组件特有样式 */
.progress-wrapper {
  margin: 20rpx 0;
}
</style>