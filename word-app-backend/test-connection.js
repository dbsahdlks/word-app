const mysql = require('mysql2');

// 创建连接
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'app_user',
  password: 'asdQWE05--',  // 替换成你安装MySQL时设置的密码
  database: 'mysql'  // 先连接到默认的mysql数据库测试
});

// 测试连接
connection.connect((err) => {
  if (err) {
    console.error('❌ 连接失败:', err.message);
  } else {
    console.log('✅ 成功连接到MySQL服务器!');
    
    // 执行一个简单查询
    connection.query('SELECT version() as version', (err, results) => {
      if (err) {
        console.error('❌ 查询失败:', err.message);
      } else {
        console.log('✅ MySQL版本:', results[0].version);
      }
      connection.end(); // 关闭连接
    });
  }
});