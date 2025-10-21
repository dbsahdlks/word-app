<template>
  <view class="room-detail-page">
    <!-- 房间头部信息 -->
    <view class="room-header common-card">
      <view class="room-basic-info">
        <text class="room-name">{{ roomInfo.name }}</text>
        <text class="room-desc">{{ roomInfo.description }}</text>
        <view class="room-stats">
          <text class="stat">{{ roomInfo.memberCount }}/{{ roomInfo.maxMembers }}人</text>
          <text class="stat">{{ roomInfo.currentWordbook }}</text>
        </view>
      </view>
      <view class="room-status">
        <view class="status-indicator" :class="roomInfo.status"></view>
        <text class="status-text">{{ getStatusText(roomInfo.status) }}</text>
      </view>
    </view>

    <!-- 成员排名 -->
    <view class="section common-card">
      <view class="section-title">成员排名</view>
      <view class="ranking-list">
        <view
          v-for="(member, index) in roomMembers"
          :key="member.userId"
          class="ranking-item common-card card-hover"
          :class="{ 
            'top-three': index < 3,
            'current-user': member.isCurrentUser
          }"
        >
          <view class="rank-number">
            <text>{{ index + 1 }}</text>
          </view>
          <view class="rank-avatar">
            <uni-icons type="person" size="36" color="#ffffff" />
          </view>
          <view class="rank-info">
            <text class="rank-name">{{ member.userName }}</text>
            <text class="rank-stats">学习了 {{ member.learnedCount }} 个单词</text>
          </view>
          <view class="rank-badge" v-if="index < 3">
            <uni-icons :type="getRankIcon(index)" size="28" color="#FFD700" />
          </view>
          <view class="current-user-tag" v-if="member.isCurrentUser">
            <text>我</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 学习统计 -->
    <view class="section common-card">
      <view class="section-title">学习统计</view>
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-number">{{ totalLearnedWords }}</text>
          <text class="stat-label">房间总学习单词</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ avgLearnedWords }}</text>
          <text class="stat-label">人均学习单词</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ myRank }}</text>
          <text class="stat-label">我的排名</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ myLearnedWords }}</text>
          <text class="stat-label">我的学习单词</text>
        </view>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="action-buttons">
      <button class="action-btn common-card card-hover" @click="startStudy">
        <uni-icons type="compose" size="32" color="#ffffff" />
        <text>开始学习</text>
      </button>
      <button class="action-btn common-card card-hover" @click="inviteToRoom">
        <uni-icons type="personadd" size="32" color="#ffffff" />
        <text>邀请好友</text>
      </button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      roomId: null,
      roomInfo: {},
      roomMembers: []
    }
  },
  onLoad(options) {
    this.roomId = options.id
    this.loadRoomData()
  },
  computed: {
    totalLearnedWords() {
      return this.roomMembers.reduce((total, member) => total + member.learnedCount, 0)
    },
    avgLearnedWords() {
      return Math.round(this.totalLearnedWords / this.roomMembers.length)
    },
    myLearnedWords() {
      const currentUser = this.roomMembers.find(member => member.isCurrentUser)
      return currentUser ? currentUser.learnedCount : 0
    },
    myRank() {
      const currentUserIndex = this.roomMembers.findIndex(member => member.isCurrentUser)
      return currentUserIndex >= 0 ? currentUserIndex + 1 : '-'
    }
  },
  methods: {
    loadRoomData() {
      // 模拟根据房间ID获取数据
      const roomDataMap = {
        1: {
          roomInfo: {
            id: 1,
            name: '考研英语冲刺小组',
            description: '每天50词，坚持就是胜利！',
            memberCount: 6,
            maxMembers: 6,
            currentWordbook: 'CET-6',
            status: 'studying'
          },
          members: [
            { userId: 101, userName: '考研小能手', learnedCount: 245, isCurrentUser: false },
            { userId: 102, userName: '词汇达人', learnedCount: 198, isCurrentUser: false },
            { userId: 103, userName: '坚持就是胜利', learnedCount: 176, isCurrentUser: false },
            { userId: 104, userName: '英语爱好者', learnedCount: 152, isCurrentUser: true },
            { userId: 105, userName: '每日打卡', learnedCount: 134, isCurrentUser: false },
            { userId: 106, userName: '新手起步', learnedCount: 87, isCurrentUser: false }
          ]
        },
        2: {
          roomInfo: {
            id: 2,
            name: '四级词汇互助',
            description: '互相监督，共同进步',
            memberCount: 5,
            maxMembers: 8,
            currentWordbook: 'CET-4',
            status: 'waiting'
          },
          members: [
            { userId: 201, userName: '四级必过', learnedCount: 312, isCurrentUser: false },
            { userId: 202, userName: '英语小王子', learnedCount: 287, isCurrentUser: false },
            { userId: 203, userName: '学习爱好者', learnedCount: 265, isCurrentUser: true },
            { userId: 204, userName: '词汇积累', learnedCount: 243, isCurrentUser: false },
            { userId: 205, userName: '新手入门', learnedCount: 198, isCurrentUser: false }
          ]
        },
        3: {
          roomInfo: {
            id: 3,
            name: '托福词汇挑战',
            description: '高强度训练，适合进阶',
            memberCount: 4,
            maxMembers: 4,
            currentWordbook: 'TOEFL',
            status: 'studying'
          },
          members: [
            { userId: 301, userName: '托福高手', learnedCount: 432, isCurrentUser: false },
            { userId: 302, userName: '留学梦想', learnedCount: 398, isCurrentUser: false },
            { userId: 303, userName: '英语进阶', learnedCount: 376, isCurrentUser: true },
            { userId: 304, userName: '词汇挑战者', learnedCount: 354, isCurrentUser: false }
          ]
        }
      }
      
      const data = roomDataMap[this.roomId]
      if (data) {
        this.roomInfo = data.roomInfo
        // 按学习单词数排序
        this.roomMembers = data.members.sort((a, b) => b.learnedCount - a.learnedCount)
      }
    },
    
    getStatusText(status) {
      const statusMap = {
        studying: '学习中',
        waiting: '等待中',
        finished: '已结束'
      }
      return statusMap[status] || '未知'
    },
    
    getRankIcon(index) {
      const icons = ['star', 'star', 'star']
      return icons[index] || 'star'
    },
    
    startStudy() {
      uni.showToast({
        title: '开始学习',
        icon: 'success'
      })
    },
    
    inviteToRoom() {
      uni.showActionSheet({
        itemList: ['微信好友', 'QQ好友', '复制邀请链接'],
        success: (res) => {
          const methods = ['微信', 'QQ', '链接']
          uni.showToast({
            title: `已通过${methods[res.tapIndex]}邀请好友加入房间`,
            icon: 'success'
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.room-detail-page {
  padding: 30rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.room-basic-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.room-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 10rpx;
}

.room-desc {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 15rpx;
}

.room-stats {
  display: flex;
  gap: 20rpx;
}

.stat {
  font-size: 24rpx;
  color: rgba(111, 168, 255, 0.8);
  font-weight: 600;
}

.room-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5rpx;
}

.status-indicator {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
}

.status-indicator.studying {
  background-color: #4CD964;
}

.status-indicator.waiting {
  background-color: #FF9500;
}

.status-indicator.finished {
  background-color: #FF3B30;
}

.status-text {
  font-size: 22rpx;
  color: #666;
}

.section {
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  margin-bottom: 20rpx;
  color: #333;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx;
  position: relative;
}

.ranking-item.top-three {
  background: rgba(255, 215, 0, 0.1);
}

.ranking-item.current-user {
  background: rgba(111, 168, 255, 0.1);
  border: 2rpx solid rgba(111, 168, 255, 0.3);
}

.rank-number {
  width: 50rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 800;
  color: rgba(111, 168, 255, 0.8);
}

.rank-avatar {
  width: 60rpx;
  height: 60rpx;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rank-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.rank-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 5rpx;
}

.rank-stats {
  font-size: 22rpx;
  color: #666;
}

.rank-badge {
  display: flex;
  align-items: center;
}

.current-user-tag {
  position: absolute;
  top: 10rpx;
  right: 20rpx;
  background: rgba(111, 168, 255, 0.8);
  color: #fff;
  border-radius: 20rpx;
  padding: 4rpx 12rpx;
  font-size: 20rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  background: rgba(111, 168, 255, 0.1);
  border-radius: 20rpx;
}

.stat-number {
  font-size: 36rpx;
  font-weight: 800;
  color: rgba(111, 168, 255, 0.9);
  margin-bottom: 10rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  padding: 30rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: 25rpx;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 25rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 600;
}

/* 通用卡片样式 */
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
</style>