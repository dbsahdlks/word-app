// cloudfunctions/wordService/index.js
'use strict';

const db = uniCloud.database();

exports.main = async (event, context) => {
  const { action, library, count = 20, lastSyncTime, progressData } = event;
  
  try {
    switch (action) {
      case 'getWords':
        return await getWords(library, count, lastSyncTime);
      
      case 'syncProgress':
        return await syncProgress(progressData);
      
      case 'getLibraryStats':
        return await getLibraryStats(library);
      
      default:
        return {
          success: false,
          message: '未知操作',
          data: null
        };
    }
  } catch (error) {
    console.error('云函数执行错误:', error);
    return {
      success: false,
      message: error.message,
      data: null
    };
  }
};

/**
 * 获取单词数据
 */
async function getWords(library, count, lastSyncTime) {
  // 构建查询条件
  let whereCondition = { library: library };
  
  // 如果有最后同步时间，只获取之后更新的单词
  if (lastSyncTime) {
    whereCondition.updateTime = db.command.gt(lastSyncTime);
  }
  
  const collection = db.collection('words');
  const result = await collection
    .where(whereCondition)
    .limit(count)
    .get();
  
  return {
    success: true,
    message: '获取单词成功',
    data: result.data,
    timestamp: Date.now()
  };
}

/**
 * 同步学习进度
 */
async function syncProgress(progressData) {
  const collection = db.collection('user_progress');
  
  // 这里简单实现，实际应该根据用户ID更新
  const result = await collection.add({
    ...progressData,
    syncTime: Date.now()
  });
  
  return {
    success: true,
    message: '进度同步成功',
    data: result
  };
}

/**
 * 获取词库统计信息
 */
async function getLibraryStats(library) {
  const collection = db.collection('words');
  const countResult = await collection.where({ library: library }).count();
  
  return {
    success: true,
    message: '获取统计成功',
    data: {
      total: countResult.total,
      library: library
    }
  };
}