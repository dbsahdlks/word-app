<template>
  <view class="container">
    <view class="header">
      <text class="title">数据管理</text>
    </view>
    
    <view class="card">
      <text class="card-title">批量导入单词</text>
      <text class="card-desc">一次性导入200个四级核心词汇</text>
      
      <button class="import-btn" @click="startBatchImport" :disabled="importing">
        {{ importing ? '导入中...' : '开始批量导入' }}
      </button>
      
      <view class="progress" v-if="importing">
        <text>正在导入，请耐心等待2-3分钟...</text>
        <progress percent="50" show-info />
      </view>
    </view>

    <view class="card">
      <text class="card-title">导入状态</text>
      <text class="status" v-if="importResult">
        {{ importResult.message }}
      </text>
      <text class="status" v-else>
        尚未导入数据
      </text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      importing: false,
      importResult: null
    }
  },
  
  methods: {
    async startBatchImport() {
      // 确认对话框
      uni.showModal({
        title: '确认批量导入',
        content: '这将导入200个四级单词，需要2-3分钟，确认继续吗？',
        success: async (res) => {
          if (res.confirm) {
            await this.executeBatchImport();
          }
        }
      });
    },
    
    async executeBatchImport() {
      this.importing = true;
      this.importResult = null;
      
      uni.showLoading({
        title: '正在批量导入200个单词...\n这可能需要几分钟',
        mask: true
      });
      
      try {
        const result = await uniCloud.callFunction({
          name: 'batchImportAPI'
        });
        
        uni.hideLoading();
        this.importing = false;
        
        if (result.result.success) {
          this.importResult = result.result;
          uni.showModal({
            title: '导入成功',
            content: result.result.message,
            showCancel: false,
            success: () => {
              // 导入成功后可以跳转到首页或刷新数据
              uni.navigateBack();
            }
          });
          console.log('导入详情:', result.result);
        } else {
          this.importResult = result.result;
          uni.showModal({
            title: '导入失败',
            content: result.result.message,
            showCancel: false
          });
        }
      } catch (error) {
        uni.hideLoading();
        this.importing = false;
        uni.showToast({
          title: '调用云函数失败',
          icon: 'none'
        });
        console.error('错误:', error);
      }
    }
  }
}
</script>

<style scoped>
.container {
  padding: 30rpx;
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  text-align: center;
  margin-bottom: 40rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.card {
  background: white;
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.1);
}

.card-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.card-desc {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.import-btn {
  background: #007AFF;
  color: white;
  border: none;
  border-radius: 15rpx;
  height: 80rpx;
  font-size: 28rpx;
}

.import-btn:disabled {
  background: #cccccc;
}

.progress {
  margin-top: 30rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid #eee;
}

.status {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
}
</style>