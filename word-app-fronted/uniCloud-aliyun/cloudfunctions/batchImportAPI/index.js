// cloudfunctions/batchImportAPI/index.js
'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
  try {
    // 四级词汇列表（200个核心词汇）
    const wordList = [
      'abandon', 'ability', 'able', 'abroad', 'absence', 'absolute', 'absorb', 
      'abstract', 'abundant', 'abuse', 'academic', 'academy', 'accelerate', 
      'accent', 'accept', 'access', 'accident', 'accommodate', 'accompany', 
      'accomplish', 'account', 'accountant', 'accumulate', 'accurate', 
      'accuse', 'accustomed', 'achieve', 'achievement', 'acid', 'acknowledge',
      'acquire', 'acquisition', 'acre', 'across', 'act', 'action', 'active',
      'activity', 'actor', 'actress', 'actual', 'actually', 'adapt', 'add',
      'addition', 'additional', 'address', 'adequate', 'adjust', 'administration',
      'admire', 'admission', 'admit', 'adopt', 'adult', 'advance', 'advanced',
      'advantage', 'adventure', 'advertise', 'advertisement', 'advice', 'advise',
      'advocate', 'affair', 'affect', 'affection', 'afford', 'afraid', 'after',
      'afternoon', 'afterward', 'again', 'against', 'age', 'agency', 'agent',
      'ago', 'agree', 'agreement', 'agriculture', 'ahead', 'aid', 'aim', 'air',
      'aircraft', 'airline', 'airport', 'alarm', 'album', 'alcohol', 'alert',
      'alike', 'alive', 'all', 'alliance', 'allow', 'almost', 'alone', 'along',
      'aloud', 'alphabet', 'already', 'also', 'alter', 'alternative', 'although',
      'altitude', 'altogether', 'aluminum', 'always', 'amateur', 'amaze', 'ambition',
      'ambulance', 'among', 'amount', 'amuse', 'analysis', 'analyze', 'ancestor',
      'anchor', 'ancient', 'and', 'anger', 'angle', 'angry', 'animal', 'anniversary',
      'announce', 'annoy', 'annual', 'another', 'answer', 'ant', 'anticipate',
      'anxiety', 'anxious', 'any', 'anybody', 'anyhow', 'anyone', 'anything',
      'anyway', 'anywhere', 'apart', 'apartment', 'apologize', 'apology', 'apparent',
      'appeal', 'appear', 'appearance', 'appetite', 'applause', 'apple', 'appliance',
      'applicant', 'application', 'apply', 'appoint', 'appointment', 'appreciate',
      'approach', 'appropriate', 'approval', 'approve', 'approximate', 'April',
      'arbitrary', 'architect', 'architecture', 'area', 'argue', 'argument', 'arise',
      'arithmetic', 'arm', 'army', 'around', 'arouse', 'arrange', 'arrangement',
      'arrest', 'arrival', 'arrive', 'arrow', 'art', 'article', 'artificial',
      'artist', 'artistic', 'as', 'ash', 'ashamed', 'aside', 'ask', 'asleep',
      'aspect', 'assemble', 'assembly', 'assess', 'asset', 'assign', 'assignment'
    ];

    console.log(`开始批量导入 ${wordList.length} 个单词`);
    
    const results = [];
    const batchSize = 5; // 减少每批处理数量，避免超时
    let successCount = 0;
    let failCount = 0;
    
    // 分批处理，避免云函数超时和API限制
    for (let i = 0; i < wordList.length; i += batchSize) {
      const batch = wordList.slice(i, i + batchSize);
      console.log(`处理批次: ${i} 到 ${i + batchSize}`);
      
      // 逐个处理，而不是并发，避免API限制
      for (const word of batch) {
        try {
          const wordData = await fetchWordDataWithRetry(word);
          if (wordData) {
            results.push(wordData);
            successCount++;
            console.log(`✅ 成功获取: ${word}`);
          } else {
            failCount++;
            console.log(`❌ 失败: ${word}`);
          }
          
          // 每个单词之间延迟1-2秒，避免触发API限制
          await delay(1500 + Math.random() * 1000);
          
        } catch (error) {
          failCount++;
          console.error(`处理单词 ${word} 时出错:`, error.message);
        }
      }
      
      console.log(`当前进度: ${i + batchSize}/${wordList.length}, 成功: ${successCount}, 失败: ${failCount}`);
      
      // 每批之间延迟3秒
      if (i + batchSize < wordList.length) {
        console.log('等待3秒后继续下一批...');
        await delay(3000);
      }
    }
    
    console.log(`处理完成: 成功 ${successCount}, 失败 ${failCount}`);
    
    // 批量插入数据库
    if (results.length > 0) {
      // 分批插入数据库，避免单次插入过多
      const insertBatchSize = 20;
      let insertedCount = 0;
      
      for (let i = 0; i < results.length; i += insertBatchSize) {
        const insertBatch = results.slice(i, i + insertBatchSize);
        const insertResult = await db.collection('words').add(insertBatch);
        insertedCount += insertResult.ids.length;
        console.log(`插入批次 ${i / insertBatchSize + 1}: ${insertResult.ids.length} 条记录`);
        
        // 插入批次间短暂延迟
        if (i + insertBatchSize < results.length) {
          await delay(500);
        }
      }
      
      console.log(`数据库插入完成，共插入 ${insertedCount} 条记录`);
      
      return {
        success: true,
        message: `批量导入完成！成功导入 ${successCount} 个单词，失败 ${failCount} 个`,
        totalWords: wordList.length,
        successfulImports: successCount,
        failedImports: failCount,
        failedWords: wordList.filter((word, index) => {
          // 找出失败的单词
          const successWords = results.map(r => r.word);
          return !successWords.includes(word);
        })
      };
    } else {
      return {
        success: false,
        message: '没有成功获取到任何单词数据'
      };
    }
    
  } catch (error) {
    console.error('批量导入失败:', error);
    return {
      success: false,
      message: `导入过程出错: ${error.message}`
    };
  }
};

// 带重试机制的单词数据获取
async function fetchWordDataWithRetry(word, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const wordData = await fetchWordData(word);
      if (wordData) {
        return wordData;
      }
    } catch (error) {
      console.log(`获取单词 ${word} 第 ${attempt} 次尝试失败:`, error.message);
      if (attempt < maxRetries) {
        // 重试前等待时间递增
        const waitTime = attempt * 2000;
        console.log(`等待 ${waitTime}ms 后重试...`);
        await delay(waitTime);
      }
    }
  }
  console.log(`单词 ${word} 经过 ${maxRetries} 次尝试后仍失败`);
  return null;
}

// 获取单个单词数据
async function fetchWordData(word) {
  try {
    const apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
    
    const response = await uniCloud.httpclient.request(apiUrl, {
      method: 'GET',
      dataType: 'json',
      timeout: 15000 // 增加到15秒超时
    });
    
    if (response.status === 200 && response.data && response.data[0]) {
      const wordData = response.data[0];
      
      // 提取需要的信息
      const pronunciation = wordData.phonetics?.[0]?.text || '';
      let definition = '暂无释义';
      let example = '暂无例句';
      
      // 获取第一个有意义的释义和例句
      if (wordData.meanings && wordData.meanings[0]) {
        const firstMeaning = wordData.meanings[0];
        if (firstMeaning.definitions && firstMeaning.definitions[0]) {
          const firstDefinition = firstMeaning.definitions[0];
          definition = firstDefinition.definition || definition;
          example = firstDefinition.example || example;
        }
      }
      
      // 生成选项
      const options = generateOptions(definition);
      
      return {
        word: wordData.word,
        pronunciation: pronunciation,
        definition: definition,
        example: example,
        options: options,
        library: 'CET-4',
        updateTime: Date.now(),
        createTime: Date.now()
      };
    } else {
      console.log(`单词 ${word} API返回空数据`);
      return null;
    }
  } catch (error) {
    console.error(`获取单词 ${word} 失败:`, error.message);
    throw error; // 抛出错误以便重试机制捕获
  }
}

// 生成选择题选项
function generateOptions(correctDefinition) {
  const commonOptions = [
    "放弃", "能力", "国外", "缺席", "绝对的", "吸收", "抽象的", 
    "丰富的", "滥用", "学术的", "学院", "加速", "口音", "接受", 
    "访问", "事故", "容纳", "陪伴", "完成", "账户", "适应", 
    "增加", "地址", "足够的", "调整", "管理", "钦佩", "承认", 
    "采用", "成年人", "优势", "冒险", "广告", "建议", "影响",
    "负担", "年龄", "机构", "同意", "农业", "目标", "飞机", 
    "机场", "警报", "酒精", "活着", "联盟", "允许", "改变", 
    "虽然", "高度", "总是", "业余", "惊讶", "野心", "数量", 
    "分析", "祖先", "古代", "动物", "宣布", "年度", "回答", 
    "焦虑", "任何", "公寓", "道歉", "明显", "出现", "食欲",
    "苹果", "申请", "任命", "欣赏", "方法", "批准", "四月", 
    "建筑师", "区域", "争论", "出现", "算术", "军队", "安排", 
    "到达", "艺术", "文章", "人工的", "艺术家", "方面", "组装", 
    "评估", "分配"
  ];
  
  // 从常用选项中随机选择3个，确保不重复
  const wrongOptions = [];
  const usedIndices = new Set();
  
  while (wrongOptions.length < 3 && usedIndices.size < commonOptions.length) {
    const randomIndex = Math.floor(Math.random() * commonOptions.length);
    if (!usedIndices.has(randomIndex) && commonOptions[randomIndex] !== correctDefinition) {
      wrongOptions.push(commonOptions[randomIndex]);
      usedIndices.add(randomIndex);
    }
  }
  
  // 如果选项不足，补充一些通用选项
  while (wrongOptions.length < 3) {
    wrongOptions.push(`选项${wrongOptions.length + 1}`);
  }
  
  // 合并并打乱顺序
  const allOptions = [correctDefinition, ...wrongOptions];
  return shuffleArray(allOptions);
}

// 打乱数组顺序
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// 延迟函数
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}