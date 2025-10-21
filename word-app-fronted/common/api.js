// common/api.js
// 定义一个获取单词数据的函数，它返回一个 Promise 对象
export function getWordData(params) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: 'https://api.example.com/words', // 替换为你的真实单词API地址
      method: 'GET', // 根据API要求，也可能是POST
      data: params, // 请求参数，例如单词类型、数量等
      success: (res) => {
        // 请求成功，将返回的数据通过resolve传递出去
        resolve(res.data);
      },
      fail: (err) => {
        // 请求失败，将错误信息通过reject传递出去
        reject(err);
      }
      // 注意：complete回调函数中的res在UTS中为any类型，直接使用'.'访问属性可能报错，建议在success或fail中处理 :cite[1]。
    });
  });
}