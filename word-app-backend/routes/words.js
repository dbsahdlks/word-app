const express = require('express');
const { promisePool } = require('../config/database');

const router = express.Router();

// 获取所有公开单词本
router.get('/wordbooks', async (req, res) => {
    try {
        // 使用 query 而不是 execute
        const [wordbooks] = await promisePool.query(
            'SELECT * FROM wordbooks WHERE is_public = true ORDER BY id'
        );
        
        // 获取每个单词本的单词数量
        for (let wordbook of wordbooks) {
            const [countResult] = await promisePool.query(
                'SELECT COUNT(*) as word_count FROM wordbook_words WHERE wordbook_id = ?',
                [wordbook.id]
            );
            wordbook.word_count = countResult[0].word_count;
        }

        res.json(wordbooks);
    } catch (error) {
        console.error('获取单词本错误:', error);
        res.status(500).json({ error: '服务器内部错误: ' + error.message });
    }
});

// 获取特定单词本的单词列表 - 使用 query 方法
router.get('/wordbooks/:id/words', async (req, res) => {
    try {
        const { id } = req.params;
        let { page = 1, limit = 20 } = req.query;
        
        const wordbookId = parseInt(id);
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const offset = (pageNum - 1) * limitNum;

        if (isNaN(wordbookId)) {
            return res.status(400).json({ error: '无效的单词本ID' });
        }

        // 验证单词本是否存在
        const [wordbooks] = await promisePool.query(
            'SELECT * FROM wordbooks WHERE id = ? AND is_public = true',
            [wordbookId]
        );

        if (wordbooks.length === 0) {
            return res.status(404).json({ error: '单词本不存在' });
        }

        // 使用 query 而不是 execute（解决 LIMIT 问题）
        const [words] = await promisePool.query(`
            SELECT w.* 
            FROM words w
            JOIN wordbook_words ww ON w.id = ww.word_id
            WHERE ww.wordbook_id = ?
            ORDER BY ww.order_index
            LIMIT ? OFFSET ?
        `, [wordbookId, limitNum, offset]);

        // 获取总单词数
        const [countResult] = await promisePool.query(
            'SELECT COUNT(*) as total FROM wordbook_words WHERE wordbook_id = ?',
            [wordbookId]
        );

        res.json({
            wordbook: wordbooks[0],
            words,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total: countResult[0].total,
                totalPages: Math.ceil(countResult[0].total / limitNum)
            }
        });
    } catch (error) {
        console.error('获取单词错误:', error);
        res.status(500).json({ error: '服务器内部错误: ' + error.message });
    }
});

// 搜索单词 - 使用 query 方法
router.get('/search', async (req, res) => {
    try {
        const { q, limit = 10 } = req.query;

        if (!q || q.trim() === '') {
            return res.status(400).json({ error: '搜索关键词不能为空' });
        }

        const searchTerm = `%${q.trim()}%`;
        const limitNum = parseInt(limit);

        // 使用 query 而不是 execute
        const [words] = await promisePool.query(
            `SELECT * FROM words 
             WHERE word LIKE ? OR definition LIKE ?
             LIMIT ?`,
            [searchTerm, searchTerm, limitNum]
        );

        res.json(words);
    } catch (error) {
        console.error('搜索单词错误:', error);
        res.status(500).json({ error: '服务器内部错误: ' + error.message });
    }
});

module.exports = router;