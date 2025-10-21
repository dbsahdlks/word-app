// word-app-backend/scripts/import-cet4.js
const cet4Words = [
  'abandon', 'ability', 'able', 'abortion', 'about', 
  'above', 'abroad', 'absence', 'absolute', 'absorb'
  // ... 完整的四级词汇表
];

// 调用后端云函数导入数据
async function importCET4Words() {
  try {
    const result = await uniCloud.callFunction({
      name: 'batchImportWords',
      data: {
        wordList: cet4Words,
        category: 'cet4'
      }
    });
    
    console.log('四级词汇导入结果:', result);
  } catch (error) {
    console.error('导入失败:', error);
  }
}

importCET4Words();