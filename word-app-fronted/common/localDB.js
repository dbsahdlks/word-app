// common/localDB.js
export class LocalDB {
  constructor() {
    this.storageKey = 'word_storage_v1';
    this.syncTimeKey = 'last_sync_time';
  }

  /**
   * 保存单词到本地存储
   */
  saveWords(words) {
    try {
      const existingData = this.getAllWords();
      const newData = { ...existingData };
      
      words.forEach(word => {
        if (!newData[word.library]) {
          newData[word.library] = [];
        }
        
        // 检查是否已存在，避免重复
        const existingIndex = newData[word.library].findIndex(w => w.id === word.id);
        if (existingIndex === -1) {
          newData[word.library].push({
            ...word,
            localSaveTime: Date.now(),
            mastered: word.mastered || 0 // 0-未学, 1-学习中, 2-已掌握
          });
        } else {
          // 更新已存在的单词
          newData[word.library][existingIndex] = {
            ...newData[word.library][existingIndex],
            ...word,
            localSaveTime: Date.now()
          };
        }
      });
      
      uni.setStorageSync(this.storageKey, newData);
      console.log(`成功保存 ${words.length} 个单词到本地`);
      return true;
    } catch (error) {
      console.error('保存单词到本地失败:', error);
      return false;
    }
  }

  /**
   * 获取指定词库的单词
   */
  getWords(library, count = 15) {
    try {
      const allData = this.getAllWords();
      const libraryWords = allData[library] || [];
      
      // 按掌握程度排序：未学的优先
      const sortedWords = libraryWords.sort((a, b) => {
        return (a.mastered || 0) - (b.mastered || 0);
      });
      
      return sortedWords.slice(0, count);
    } catch (error) {
      console.error('获取本地单词失败:', error);
      return [];
    }
  }

  /**
   * 检查本地是否有足够的单词
   */
  hasEnoughWords(library, count) {
    const allData = this.getAllWords();
    return (allData[library] || []).length >= count;
  }

  /**
   * 获取所有本地单词数据
   */
  getAllWords() {
    try {
      return uni.getStorageSync(this.storageKey) || {};
    } catch (error) {
      console.error('获取所有本地单词失败:', error);
      return {};
    }
  }

  /**
   * 更新单词掌握程度
   */
  updateWordMastery(library, wordId, masteryLevel) {
    try {
      const allData = this.getAllWords();
      if (allData[library]) {
        const wordIndex = allData[library].findIndex(w => w.id === wordId);
        if (wordIndex !== -1) {
          allData[library][wordIndex].mastered = masteryLevel;
          allData[library][wordIndex].lastReview = Date.now();
          uni.setStorageSync(this.storageKey, allData);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('更新单词掌握程度失败:', error);
      return false;
    }
  }

  /**
   * 获取最后同步时间
   */
  getLastSyncTime() {
    return uni.getStorageSync(this.syncTimeKey) || 0;
  }

  /**
   * 更新同步时间
   */
  updateSyncTime() {
    uni.setStorageSync(this.syncTimeKey, Date.now());
  }

  /**
   * 清除本地数据（用于调试）
   */
  clearData() {
    uni.removeStorageSync(this.storageKey);
    uni.removeStorageSync(this.syncTimeKey);
    console.log('本地数据已清除');
  }
}