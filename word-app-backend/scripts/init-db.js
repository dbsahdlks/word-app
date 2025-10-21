const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
});

console.log('🚀 开始初始化数据库...');

// 读取SQL文件
const sqlFile = fs.readFileSync(path.join(__dirname, '../database/init.sql'), 'utf8');

connection.connect((err) => {
    if (err) {
        console.error('❌ 数据库连接失败:', err.message);
        process.exit(1);
    }
    
    console.log('✅ 成功连接到MySQL服务器');
    
    // 执行SQL脚本
    connection.query(sqlFile, (err, results) => {
        if (err) {
            console.error('❌ 数据库初始化失败:', err.message);
            connection.end();
            process.exit(1);
        }
        
        console.log('🎉 数据库初始化成功！');
        console.log('📊 已创建：');
        console.log('   - 数据库: word_app');
        console.log('   - 表结构: 7张表');
        console.log('   - 示例数据: 单词本和单词');
        
        connection.end();
        process.exit(0);
    });
});