// cloudfunctions/qwen-chat/index.js
const axios = require('axios');

// 从环境变量获取 API Key（更安全）
const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY;

exports.main = async function(event, context) {
  try {
    const { message } = event;
    
    if (!message || typeof message !== 'string') {
      return {
        code: -1,
        msg: '缺少有效消息内容',
        data: ''
      };
    }

    const url = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

    const response = await axios.post(
      url,
      {
        model: 'qwen3-max', // 可改为 qwen-plus 等
        messages: [
          {
            role: 'user',
            content: message
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${DASHSCOPE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 设置超时
      }
    );

    const aiReply = response.data.choices?.[0]?.message?.content;

    if (!aiReply) {
      throw new Error('AI 返回内容为空');
    }

    return {
      code: 0,
      msg: 'success',
      data: aiReply.trim()
    };

  } catch (error) {
    console.error('Qwen API Error:', error.response?.data || error.message);

    return {
      code: -1,
      msg: error.message || 'AI 请求失败，请稍后重试',
      data: ''
    };
  }
};