// 前端只需要调用后端云函数，不直接与外部API交互
methods: {
  async loadWordsFromBackend(bookId) {
    this.loading = true;
    
    try {
      const result = await uniCloud.callFunction({
        name: 'getLearningWords',
        data: { 
          bookId: bookId,
          limit: this.dailyTarget 
        }
      });
      
      if (result.result.code === 200) {
        this.words = result.result.data.map(word => this.formatWordData(word));
        console.log('✅ 成功加载学习单词');
      } else {
        console.log('❌ 加载单词失败:', result.result.message);
        this.words = this.getDefaultWords();
      }
    } catch (error) {
      console.error('❌ 调用云函数失败:', error);
      this.words = this.getDefaultWords();
    } finally {
      this.loading = false;
    }
  },
  
  formatWordData(word) {
    return {
      word: word.word,
      pronunciation: word.pronunciation,
      example: word.examples && word.examples.length > 0 ? word.examples[0].sentence : `${word.word} is a common word.`,
      translation: word.examples && word.examples.length > 0 ? word.examples[0].translation : `${word.word} 是一个常用词。`,
      definition: word.definitions && word.definitions.length > 0 ? word.definitions[0].definition : '暂无释义',
      definitions: word.definitions || []
    }
  }
}