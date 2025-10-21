// common/utils.js
export const checkEnvironment = () => {
  const systemInfo = uni.getSystemInfoSync()
  const isH5 = systemInfo.platform === 'h5'
  const isDev = process.env.NODE_ENV === 'development'
  
  return {
    platform: systemInfo.platform,
    isH5,
    isDev,
    supportAnonymousLogin: !isH5, // H5不支持匿名登录
    canUseUniCloud: typeof uniCloud !== 'undefined'
  }
}

export const initUniCloudForEnv = async () => {
  const env = checkEnvironment()
  console.log('环境信息:', env)
  
  if (!env.canUseUniCloud) {
    throw new Error('uniCloud不可用')
  }
  
  // H5环境跳过登录，直接返回成功
  if (env.isH5) {
    console.log('H5环境，跳过匿名登录')
    return { success: true, skipLogin: true }
  }
  
  // 其他环境尝试匿名登录
  try {
    const loginResult = await uniCloud.anonymousLogin()
    console.log('匿名登录成功:', loginResult)
    return { success: true, skipLogin: false }
  } catch (error) {
    console.error('匿名登录失败:', error)
    return { success: false, error: error.message }
  }
}