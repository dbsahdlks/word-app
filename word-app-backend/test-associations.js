// test-associations.js
const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

console.log('🔍 验证数据关联...');

connection.connect((err) => {
    if (err) {
        console.error('❌ 连接失败:', err.message);
        return;
    }
    
    // 检查关联数据
    connection.query(`
        SELECT wb.name as wordbook_name, w.word, ww.order_index
        FROM wordbook_words ww
        JOIN wordbooks wb ON ww.wordbook_id = wb.id
        JOIN words w ON ww.word_id = w.id
        ORDER BY wb.id, ww.order_index
    `, (err, results) => {
        if (err) {
            console.error('❌ 查询失败:', err.message);
        } else {
            console.log('✅ 关联数据:');
            results.forEach(row => {
                console.log(`   - ${row.wordbook_name}: ${row.word} (顺序: ${row.order_index})`);
            });
        }
        
        connection.end();
    });
});