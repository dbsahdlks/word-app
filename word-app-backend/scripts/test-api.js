// API测试脚本
async function testAPIInteraction() {
  const testWords = ['hello', 'test', 'computer', 'language'];
  
  console.log('🧪 开始API交互测试...\n');
  
  for (const word of testWords) {
    console.log(`测试单词: "${word}"`);
    
    const result = await uniCloud.callFunction({
      name: 'fetchWordData',
      data: { word }
    });
    
    if (result.result.code === 200) {
      console.log(`✅ 成功 - 单词: ${result.result.data.word}`);
      console.log(`   音标: ${result.result.data.pronunciation}`);
      console.log(`   定义: ${result.result.data.definitions[0]?.definition}`);
    } else {
      console.log(`❌ 失败 - ${result.result.message}`);
    }
    
    console.log('---');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('🧪 API测试完成');
}

testAPIInteraction();