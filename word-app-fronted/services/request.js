const BASE_URL = 'http://localhost:3000/api'

class Request {
  constructor() {
    this.baseURL = BASE_URL
  }

  async request(url, method, data = null) {
    const token = uni.getStorageSync('token')
    
    const header = {
      'Content-Type': 'application/json'
    }
    
    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }

    try {
      const response = await new Promise((resolve, reject) => {
        uni.request({
          url: `${this.baseURL}${url}`,
          method,
          data,
          header,
          success: resolve,
          fail: reject
        })
      })

      const res = response[1] || response
      
      if (res.statusCode >= 200 && res.statusCode < 300) {
        return res.data
      } else {
        throw new Error(res.data?.error || res.data?.message || '请求失败')
      }
    } catch (error) {
      console.error('API请求错误:', error)
      throw error
    }
  }

  get(url, params = null) {
    if (params) {
      const queryString = Object.keys(params)
        .filter(key => params[key] !== null && params[key] !== undefined)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
        .join('&')
      url += `?${queryString}`
    }
    return this.request(url, 'GET')
  }

  post(url, data) {
    return this.request(url, 'POST', data)
  }

  put(url, data) {
    return this.request(url, 'PUT', data)
  }

  delete(url) {
    return this.request(url, 'DELETE')
  }
}

export default new Request()