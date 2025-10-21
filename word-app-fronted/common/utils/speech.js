/**
 * Web Speech API 单词发音功能封装
 * @param {string} word - 要发音的单词（英文）
 */
export function pronounceWord(word) {
  // 检查浏览器是否支持Web Speech API
  if ('speechSynthesis' in window) {
    // 停止当前可能正在进行的发音
    window.speechSynthesis.cancel()

    // 创建发音实例
    const utterance = new SpeechSynthesisUtterance(word)
    
    // 配置发音参数（英文、美式口音）
    utterance.lang = 'en-US'
    utterance.rate = 0.9 // 语速（0.1-10）
    utterance.pitch = 1 // 音调（0-2）
    utterance.volume = 1 // 音量（0-1）

    // 开始发音
    window.speechSynthesis.speak(utterance)
  } else {
    // 不支持时提示用户
    uni.showToast({
      title: '当前浏览器不支持发音功能',
      icon: 'none',
      duration: 2000
    })
  }
}