<template>
  <view class="social-page">
    <!-- 顶部导航 -->
    <view class="social-header">
      <text class="header-title">一起背</text>
      <button class="create-room-btn common-card card-hover" @click="createStudyRoom">
        <uni-icons type="plus" size="28" color="#ffffff" />
        <text>创建房间</text>
      </button>
    </view>

    <!-- 学习房间列表 -->
    <view class="section common-card">
      <view class="section-title">学习房间</view>
      <view class="room-list">
        <view
          v-for="room in studyRooms"
          :key="room.id"
          class="room-item common-card card-hover"
          @click="joinRoom(room)"
        >
          <view class="room-info">
            <text class="room-name">{{ room.name }}</text>
            <text class="room-desc">{{ room.description }}</text>
            <view class="room-stats">
              <text class="stat">{{ room.memberCount }}/{{ room.maxMembers }}人</text>
              <text class="stat">{{ room.currentWordbook }}</text>
            </view>
          </view>
          <view class="room-status">
            <view class="status-indicator" :class="room.status"></view>
            <text class="status-text">{{ getStatusText(room.status) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 好友学习动态 -->
    <view class="section common-card">
      <view class="section-title">好友动态</view>
      <view class="friend-activities">
        <view
          v-for="activity in friendActivities"
          :key="activity.id"
          class="activity-item common-card card-hover"
        >
          <view class="activity-avatar">
            <uni-icons type="person" size="32" color="#ffffff" />
          </view>
          <view class="activity-content">
            <text class="activity-text">
              <text class="friend-name">{{ activity.friendName }}</text>
              {{ activity.action }}
            </text>
            <text class="activity-time">{{ activity.time }}</text>
          </view>
          <view class="activity-badge" v-if="activity.isNew">
            <text>新</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 排行榜 -->
    <view class="section common-card">
      <view class="section-title">本周排行榜</view>
      <view class="ranking-list">
        <view
          v-for="(rank, index) in rankings"
          :key="rank.userId"
          class="ranking-item common-card card-hover"
          :class="{ 'top-three': index < 3 }"
        >
          <view class="rank-number">
            <text>{{ index + 1 }}</text>
          </view>
          <view class="rank-avatar">
            <uni-icons type="person" size="36" color="#ffffff" />
          </view>
          <view class="rank-info">
            <text class="rank-name">{{ rank.userName }}</text>
            <text class="rank-stats">学习了 {{ rank.learnedCount }} 个单词</text>
          </view>
          <view class="rank-badge" v-if="index < 3">
            <uni-icons :type="getRankIcon(index)" size="28" color="#FFD700" />
          </view>
        </view>
      </view>
    </view>

    <!-- 快速开始 -->
    <view class="quick-start-section">
      <button class="quick-btn common-card card-hover" @click="quickMatch">
        <uni-icons type="refresh" size="32" color="#ffffff" />
        <text>快速匹配</text>
      </button>
      <button class="quick-btn common-card card-hover" @click="inviteFriend">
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
      studyRooms: [
        {
          id: 1,
          name: '考研英语冲刺小组',
          description: '每天50词，坚持就是胜利！',
          memberCount: 3,
          maxMembers: 6,
          currentWordbook: 'CET-6',
          status: 'studying'
        },
        {
          id: 2,
          name: '四级词汇互助',
          description: '互相监督，共同进步',
          memberCount: 5,
          maxMembers: 8,
          currentWordbook: 'CET-4',
          status: 'waiting'
        },
        {
          id: 3,
          name: '托福词汇挑战',
          description: '高强度训练，适合进阶',
          memberCount: 2,
          maxMembers: 4,
          currentWordbook: 'TOEFL',
          status: 'studying'
        }
      ],
      friendActivities: [
        {
          id: 1,
          friendName: '张三',
          action: '刚刚完成了今日学习目标',
          time: '2分钟前',
          isNew: true
        },
        {
          id: 2,
          friendName: '李四',
          action: '创建了一个新的学习房间',
          time: '1小时前',
          isNew: false
        },
        {
          id: 3,
          friendName: '王五',
          action: '连续学习达到了7天',
          time: '3小时前',
          isNew: false
        }
      ],
      rankings: [
        { userId: 1, userName: '学习达人', learnedCount: 156 },
        { userId: 2, userName: '词汇王者', learnedCount: 142 },
        { userId: 3, userName: '坚持之星', learnedCount: 138 },
        { userId: 4, userName: '进步飞快', learnedCount: 125 },
        { userId: 5, userName: '每日一词', learnedCount: 118 }
      ]
    }
  },
  methods: {
    createStudyRoom() {
      uni.showToast({
        title: '创建房间功能开发中',
        icon: 'none'
      })
    },
    
   joinRoom(room) {
     uni.showModal({
       title: '加入房间',
       content: `确定要加入「${room.name}」吗？`,
       success: (res) => {
         if (res.confirm) {
           uni.showToast({
             title: '加入成功',
             icon: 'success',
             success: () => {
               // 在Toast显示后跳转页面
               setTimeout(() => {
                 uni.navigateTo({
                   url: `/pages/room-detail-page/room-detail-page?id=${room.id}`
                 })
               }, 1500)
             }
           })
         }
       }
     })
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
    
    quickMatch() {
      uni.showToast({
        title: '正在寻找学习伙伴...',
        icon: 'loading'
      })
      
      setTimeout(() => {
        uni.showToast({
          title: '匹配成功！',
          icon: 'success'
        })
      }, 2000)
    },
    
    inviteFriend() {
      uni.showActionSheet({
        itemList: ['微信好友', 'QQ好友', '复制邀请链接'],
        success: (res) => {
          const methods = ['微信', 'QQ', '链接']
          uni.showToast({
            title: `已通过${methods[res.tapIndex]}邀请`,
            icon: 'success'
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.social-page {
  padding: 30rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #F0F8FF, #E6F3FF);
}

.social-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.header-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #333;
}

.create-room-btn {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 15rpx 25rpx;
  background: rgba(111, 168, 255, 0.8);
  border: none;
  border-radius: 25rpx;
  color: #fff;
  font-size: 26rpx;
  font-weight: 600;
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

.room-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.room-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx;
}

.room-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.room-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 5rpx;
}

.room-desc {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.room-stats {
  display: flex;
  gap: 20rpx;
}

.stat {
  font-size: 22rpx;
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

.friend-activities {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx;
  position: relative;
}

.activity-avatar {
  width: 60rpx;
  height: 60rpx;
  background: rgba(111, 168, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-content {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.activity-text {
  font-size: 26rpx;
  color: #333;
  margin-bottom: 5rpx;
}

.friend-name {
  font-weight: 600;
  color: rgba(111, 168, 255, 0.8);
}

.activity-time {
  font-size: 22rpx;
  color: #666;
}

.activity-badge {
  position: absolute;
  top: 15rpx;
  right: 20rpx;
  background: #FF3B30;
  color: #fff;
  border-radius: 20rpx;
  padding: 4rpx 12rpx;
  font-size: 20rpx;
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
}

.ranking-item.top-three {
  background: rgba(255, 215, 0, 0.1);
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

.quick-start-section {
  display: flex;
  gap: 20rpx;
  padding: 30rpx;
}

.quick-btn {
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