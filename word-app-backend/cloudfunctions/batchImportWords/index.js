'use strict';
const ImportMonitor = require('./import-monitor');

exports.main = async (event, context) => {
  const { wordList, category = 'cet4' } = event;
  
  if (!wordList || !Array.isArray(wordList)) {
    return { code: 400, message: '单词列表不能为空' };
  }
  
  const monitor = new ImportMonitor();
  
  try {
    const results = await monitor.batchImportWithMonitoring(wordList, category);
    
    return {
      code: 200,
      message: `批量导入完成: ${results.success} 成功, ${results.failed} 失败`,
      data: results
    };
    
  } catch (error) {
    console.error('批量导入失败:', error);
    return { code: 500, message: '批量导入失败: ' + error.message };
  }
};