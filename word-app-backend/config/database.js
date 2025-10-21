const mysql = require('mysql2');
require('dotenv').config();

// mysql2 3.x 兼容性配置
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'word_app',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: '+08:00',
    // mysql2 3.x 新增配置
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    // 类型转换配置
    typeCast: function (field, next) {
        if (field.type === 'TINY' && field.length === 1) {
            return (field.string() === '1'); // 将 TINYINT(1) 转换为 boolean
        }
        return next();
    }
});

// 创建兼容的promise wrapper
const promisePool = pool.promise();

// 测试连接
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ 数据库连接错误:', err.message);
    } else {
        console.log('✅ 数据库连接池创建成功');
        connection.release();
    }
});

module.exports = {
    connection: pool,
    promisePool
};