class APIStatusChecker {
  static checkSuccess(response) {
    if (!response) {
      return { success: false, reason: '无响应' };
    }
    
    if (response.status !== 200) {
      return { 
        success: false, 
        reason: `HTTP错误: ${response.status}`,
        status: response.status
      };
    }
    
    if (!response.data) {
      return { success: false, reason: '响应数据为空' };
    }
    
    return this.checkDictionaryAPI(response.data);
  }
  
  static checkDictionaryAPI(data) {
    if (!Array.isArray(data) || data.length === 0) {
      return { success: false, reason: '单词未找到' };
    }
    
    const wordData = data[0];
    
    if (!wordData.word) {
      return { success: false, reason: '缺少单词字段' };
    }
    
    if (!wordData.meanings || wordData.meanings.length === 0) {
      return { success: false, reason: '缺少释义数据' };
    }
    
    return { 
      success: true, 
      data: wordData,
      word: wordData.word
    };
  }
}

module.exports = APIStatusChecker;