import App from './App'
import store from './store' // 引入 store 实例

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'

// 检查store是否正确导入
console.log('Store imported:', store)

const app = new Vue({
  store, 
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  
  // 检查store
  console.log('Store in Vue3:', store)
  
  app.use(store)
  return {
    app
  }
}
// #endif