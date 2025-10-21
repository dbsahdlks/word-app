'use strict';
const APIStatusChecker = require('./api-checkers/APIStatusChecker');

exports.main = async (event, context) => {
  const { word, category = 'general' } = event;
  
  if (!word) {
    return { code: 400, message: '单词不能为空' };
  }
  
  try {
    console.log(`🔄 开始获取单词: ${word}`);
    
    const result = await uniCloud.httpclient.request(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
      {
        method: 'GET',
        dataType: 'json',
        timeout: 10000
      }
    );
    
    // 检查API响应
    const apiCheck = APIStatusChecker.checkSuccess(result);
    if (!apiCheck.success) {
      console.log(`❌ API请求失败: ${apiCheck.reason}`);
      return { code: 500, message: `API请求失败: ${apiCheck.reason}` };
    }
    
    // 处理数据
    const processedData = processAPIData(result.data[0], word);
    
    // 保存到数据库
    const saveResult = await saveWordToDB(processedData, category);
    
    if (saveResult.success) {
      return {
        code: 200,
        message: '获取单词数据成功',
        data: processedData
      };
    } else {
      return { code: 500, message: '保存到数据库失败' };
    }
    
  } catch (error) {
    console.error('获取单词数据失败:', error);
    return { code: 500, message: '获取单词数据失败: ' + error.message };
  }
};

// 数据处理函数
function processAPIData(apiData, word) {
  // 实现数据处理逻辑
  return processedData;
}

// 数据库保存函数
async function saveWordToDB(wordData, category) {
  // 实现数据库保存逻辑
  return { success: true };
}