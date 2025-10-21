const express = require('express');
const { promisePool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 获取学习计划
router.get('/plan/:wordbookId', authenticateToken, async (req, res) => {
    try {
        const { wordbookId } = req.params;
        const userId = req.user.userId;

        // 验证单词本
        const [wordbooks] = await promisePool.query(
            'SELECT * FROM wordbooks WHERE id = ? AND is_public = true',
            [wordbookId]
        );

        if (wordbooks.length === 0) {
            return res.status(404).json({ error: '单词本不存在' });
        }

        const wordbook = wordbooks[0];

        // 获取用户设置
        const [users] = await promisePool.query(
            'SELECT daily_goal FROM users WHERE id = ?',
            [userId]
        );

        const dailyGoal = users[0].daily_goal;

        // 获取新单词（用户还没学过的）
        const [newWords] = await promisePool.query(`
            SELECT w.* 
            FROM words w
            JOIN wordbook_words ww ON w.id = ww.word_id
            LEFT JOIN user_learning_records ulr ON w.id = ulr.word_id AND ulr.user_id = ?
            WHERE ww.wordbook_id = ? AND ulr.id IS NULL
            ORDER BY ww.order_index
            LIMIT ?
        `, [userId, wordbookId, dailyGoal]);

        // 获取需要复习的单词
        const [reviewWords] = await promisePool.query(`
            SELECT w.*, ulr.familiarity_level, ulr.review_stage, ulr.correct_count, ulr.wrong_count
            FROM user_learning_records ulr
            JOIN words w ON ulr.word_id = w.id
            WHERE ulr.user_id = ? AND ulr.wordbook_id = ? 
            AND (ulr.next_review_at IS NULL OR ulr.next_review_at <= NOW())
            AND ulr.status != 'mastered'
            ORDER BY ulr.next_review_at ASC
            LIMIT 30
        `, [userId, wordbookId]);

        res.json({
            wordbook,
            newWords: newWords.slice(0, Math.min(dailyGoal, newWords.length)),
            reviewWords,
            dailyStats: {
                newWordsCount: Math.min(dailyGoal, newWords.length),
                reviewWordsCount: reviewWords.length,
                dailyGoal: dailyGoal
            }
        });
    } catch (error) {
        console.error('获取学习计划错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 提交学习结果
router.post('/result', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { wordId, wordbookId, isCorrect, sessionId } = req.body;

        // 获取或创建学习记录
        const [existingRecords] = await promisePool.query(
            'SELECT * FROM user_learning_records WHERE user_id = ? AND word_id = ? AND wordbook_id = ?',
            [userId, wordId, wordbookId]
        );

        const now = new Date();
        let record = existingRecords[0];

        if (!record) {
            // 创建新学习记录
            const [result] = await promisePool.query(`
                INSERT INTO user_learning_records 
                (user_id, word_id, wordbook_id, status, familiarity_level, correct_count, wrong_count, last_reviewed_at, next_review_at)
                VALUES (?, ?, ?, 'learning', 1, ?, ?, ?, ?)
            `, [userId, wordId, wordbookId, isCorrect ? 1 : 0, isCorrect ? 0 : 1, now, calculateNextReview(1, isCorrect)]);

            record = { id: result.insertId, familiarity_level: 1, review_stage: 0 };
        } else {
            // 更新现有记录
            const newFamiliarity = isCorrect ? 
                Math.min(record.familiarity_level + 1, 5) : 
                Math.max(record.familiarity_level - 1, 1);

            const updateData = {
                familiarity_level: newFamiliarity,
                correct_count: record.correct_count + (isCorrect ? 1 : 0),
                wrong_count: record.wrong_count + (isCorrect ? 0 : 1),
                last_reviewed_at: now,
                next_review_at: calculateNextReview(newFamiliarity, isCorrect)
            };

            if (newFamiliarity >= 4) {
                updateData.status = 'mastered';
            } else if (newFamiliarity >= 2) {
                updateData.status = 'reviewing';
            }

            await promisePool.query(
                'UPDATE user_learning_records SET ? WHERE id = ?',
                [updateData, record.id]
            );
        }

        // 更新用户总学习单词数
        if (isCorrect && !record) {
            await promisePool.query(
                'UPDATE users SET total_words_learned = total_words_learned + 1 WHERE id = ?',
                [userId]
            );
        }

        res.json({ 
            success: true, 
            message: '学习记录已更新',
            familiarity_level: isCorrect ? 
                Math.min((record?.familiarity_level || 1) + 1, 5) : 
                Math.max((record?.familiarity_level || 1) - 1, 1)
        });
    } catch (error) {
        console.error('提交学习结果错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 创建学习会话
router.post('/session', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { wordbookId, sessionType } = req.body;

        const [result] = await promisePool.query(`
            INSERT INTO study_sessions (user_id, wordbook_id, session_type)
            VALUES (?, ?, ?)
        `, [userId, wordbookId, sessionType]);

        res.json({ sessionId: result.insertId });
    } catch (error) {
        console.error('创建学习会话错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 间隔重复算法：计算下次复习时间
function calculateNextReview(familiarity, isCorrect) {
    const intervals = [1, 2, 4, 7, 15, 30]; // 天数
    
    if (isCorrect) {
        const nextStage = Math.min(familiarity, intervals.length - 1);
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + intervals[nextStage]);
        return nextDate;
    } else {
        // 回答错误，明天复习
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + 1);
        return nextDate;
    }
}

module.exports = router;