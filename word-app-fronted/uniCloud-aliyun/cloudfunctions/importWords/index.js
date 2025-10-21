// cloudfunctions/importWords/index.js
'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
  const { wordList } = event; // 要导入的单词列表
  
  try {
    const results = [];
    
    // 逐个获取单词数据
    for (const word of wordList) {
      try {
        console.log(`正在获取单词: ${word}`);
        
        // 调用免费API
        const apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
        const response = await uniCloud.httpclient.request(apiUrl, {
          method: 'GET',
          dataType: 'json',
          timeout: 10000 // 10秒超时
        });
        
        if (response.status === 200 && response.data) {
          const wordData = response.data[0]; // 取第一个结果
          
          // 提取需要的数据
          const processedData = {
            word: wordData.word,
            pronunciation: wordData.phonetics[0]?.text || '',
            definition: wordData.meanings[0]?.definitions[0]?.definition || '',
            example: wordData.meanings[0]?.definitions[0]?.example || '',
            library: 'CET-4', // 设置词库类型
            updateTime: Date.now()
          };
          
          // 生成选项（简单实现）
          processedData.options = await generateOptions(processedData.definition);
          
          // 保存到数据库
          const result = await db.collection('words').add(processedData);
          results.push({ word, success: true, id: result.id });
          
          console.log(`成功导入: ${word}`);
        } else {
          results.push({ word, success: false, error: 'API返回空数据' });
        }
        
        // 延迟一下，避免请求太快
        await delay(500);
        
      } catch (wordError) {
        console.error(`获取单词 ${word} 失败:`, wordError);
        results.push({ word, success: false, error: wordError.message });
      }
    }
    
    return {
      success: true,
      message: `批量导入完成`,
      results: results
    };
    
  } catch (error) {
    console.error('导入过程出错:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// 生成选择题选项
async function generateOptions(correctDefinition) {
  // 这里简单实现，实际可以更智能
  const commonOptions = [
    "强有力的", "多彩的", "殖民地的", "高兴的",
    "放弃", "获得", "建造", "改变",
    "模糊的", "清晰的", "重要的", "简单的"
  ];
  
  // 随机选择3个错误选项
  const wrongOptions = commonOptions
    .filter(opt => opt !== correctDefinition)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  
  // 合并正确答案和错误选项并打乱顺序
  const allOptions = [correctDefinition, ...wrongOptions];
  return allOptions.sort(() => Math.random() - 0.5);
}

// 延迟函数
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}