// uniCloud/cloudfunctions/deepseek-chat/index.js
'use strict';
exports.main = async (event) => {
  const { message } = event; // 接收前端发送的消息
  
  try {
    // 获取 DeepSeek LLM 实例
    const llmManager = uniCloud.ai.getLLMManager({
      provider: 'openai', // AI服务提供商
      apiKey: 'sk-ef1427330c5d43b69e1260078fe74f60', // 替换为你的真实API密钥
      proxy: 'https://api.deepseek.com/v1' // DeepSeek API 地址:cite[2]
    });
    
    // 调用AI聊天接口
    const result = await llmManager.chatCompletion({
      messages: [
        {
          role: 'system',
          content: '你是一个专业的英语学习助手，专门帮助用户学习英语，包括解释单词、分析句子结构、练习口语、提供学习建议等。请用中文回复，但涉及到英语内容时保持英文原样。'
        },
        {
          role: 'user',
          content: message
        }
      ],
      model: 'word-app', // 使用的模型，例如 'deepseek-chat':cite[2]:cite[8]
      max_tokens: 1000, // 生成内容的最大token数:cite[1]
      temperature: 0.7 // 控制回复的随机性，0-1之间:cite[1]
    });
    
    // 返回结果给前端
    return {
      code: 0,
      msg: 'success',
      data: result
    };
    
  } catch (error) {
    // 错误处理
    console.error('DeepSeek API调用失败:', error);
    return {
      code: 500,
      msg: 'AI服务暂时不可用: ' + error.message,
      data: ''
    };
  }
};