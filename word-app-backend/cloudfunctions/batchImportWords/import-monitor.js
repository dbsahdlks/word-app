const APIStatusChecker = require('../fetchWordData/api-checkers/APIStatusChecker');

class ImportMonitor {
  constructor() {
    this.logs = [];
    this.startTime = Date.now();
  }
  
  async batchImportWithMonitoring(wordList, category) {
    const results = {
      total: wordList.length,
      success: 0,
      failed: 0,
      details: [],
      startTime: Date.now()
    };
    
    console.log(`🚀 开始批量导入 ${wordList.length} 个单词`);
    
    for (let i = 0; i < wordList.length; i++) {
      const word = wordList[i];
      await this.processSingleWord(word, i, wordList.length, category, results);
      
      // 添加延迟避免API限制
      if (i < wordList.length - 1) {
        await this.delay(1000);
      }
    }
    
    results.endTime = Date.now();
    results.duration = results.endTime - results.startTime;
    
    this.logSummary(results);
    return results;
  }
  
  async processSingleWord(word, index, total, category, results) {
    console.log(`\n--- 处理单词 ${index + 1}/${total}: ${word} ---`);
    
    try {
      const wordData = await this.fetchWordWithDetailedCheck(word);
      
      if (wordData) {
        const saveResult = await this.saveWordToDB(wordData, category);
        
        if (saveResult.success) {
          results.success++;
          results.details.push({ word, status: 'success' });
          console.log(`✅ ${word} - 导入成功`);
        } else {
          results.failed++;
          results.details.push({ word, status: 'save_failed', error: saveResult.error });
          console.log(`❌ ${word} - 保存失败: ${saveResult.error}`);
        }
      } else {
        results.failed++;
        results.details.push({ word, status: 'api_failed', error: 'API获取失败' });
        console.log(`❌ ${word} - API获取失败`);
      }
    } catch (error) {
      results.failed++;
      results.details.push({ word, status: 'error', error: error.message });
      console.log(`💥 ${word} - 处理异常: ${error.message}`);
    }
    
    // 进度显示
    const progress = ((index + 1) / total * 100).toFixed(1);
    console.log(`📊 进度: ${progress}% (${index + 1}/${total})`);
  }
  
  async fetchWordWithDetailedCheck(word) {
    // 调用 fetchWordData 云函数
    const result = await uniCloud.callFunction({
      name: 'fetchWordData',
      data: { word }
    });
    
    return result.result.code === 200 ? result.result.data : null;
  }
  
  async saveWordToDB(wordData, category) {
    // 数据库保存逻辑
    const db = uniCloud.database();
    try {
      await db.collection('words').add({
        ...wordData,
        category,
        createTime: Date.now(),
        updateTime: Date.now()
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  logSummary(results) {
    console.log('\n🎉 批量导入完成!');
    console.log(`✅ 成功: ${results.success}`);
    console.log(`❌ 失败: ${results.failed}`);
    console.log(`⏱️  耗时: ${(results.duration / 1000).toFixed(1)}秒`);
    console.log(`📈 成功率: ${((results.success / results.total) * 100).toFixed(1)}%`);
  }
}

module.exports = ImportMonitor;