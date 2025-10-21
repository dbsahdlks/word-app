const mysql = require('mysql2');
require('dotenv').config();

console.log('🔍 测试修复后的mysql2 3.x兼容性...');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

const promisePool = pool.promise();

async function testFixedCompatibility() {
    try {
        console.log('1. 测试简单查询...');
        const [simpleResults] = await promisePool.query('SELECT 1 + 1 as result');
        console.log('✅ 简单查询成功:', simpleResults[0].result);

        console.log('2. 测试带参数的查询...');
        const [paramResults] = await promisePool.query('SELECT * FROM words WHERE id = ?', [1]);
        console.log('✅ 参数查询成功:', paramResults.length, '条记录');

        console.log('3. 测试LIMIT查询（使用query方法）...');
        const [limitResults] = await promisePool.query('SELECT * FROM words LIMIT ?', [2]);
        console.log('✅ LIMIT查询成功:', limitResults.length, '条记录');

        console.log('4. 测试多参数查询...');
        const [multiResults] = await promisePool.query(
            'SELECT * FROM words WHERE id = ? OR id = ? LIMIT ?', 
            [1, 2, 2]
        );
        console.log('✅ 多参数查询成功:', multiResults.length, '条记录');

        console.log('5. 测试复杂JOIN查询...');
        const [joinResults] = await promisePool.query(`
            SELECT w.* 
            FROM words w
            JOIN wordbook_words ww ON w.id = ww.word_id
            WHERE ww.wordbook_id = ?
            LIMIT ?
        `, [1, 3]);
        console.log('✅ JOIN查询成功:', joinResults.length, '条记录');

        console.log('🎉 所有mysql2 3.x修复测试通过！');
        
    } catch (error) {
        console.error('❌ 测试失败:', error.message);
        console.error('错误详情:', error);
    } finally {
        pool.end();
    }
}

testFixedCompatibility();