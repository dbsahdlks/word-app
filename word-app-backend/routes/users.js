const express = require('express');
const { promisePool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 获取用户资料（需要认证）
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const [users] = await promisePool.query(
            'SELECT id, username, email, avatar_url, daily_goal, current_streak, total_words_learned, created_at FROM users WHERE id = ?',
            [req.user.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: '用户不存在' });
        }

        res.json({ user: users[0] });
    } catch (error) {
        console.error('获取用户资料错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 更新用户资料
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { daily_goal, avatar_url } = req.body;
        const updateData = {};
        
        if (daily_goal !== undefined) updateData.daily_goal = daily_goal;
        if (avatar_url !== undefined) updateData.avatar_url = avatar_url;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ error: '没有提供更新数据' });
        }

        await promisePool.query(
            'UPDATE users SET ? WHERE id = ?',
            [updateData, req.user.userId]
        );

        res.json({ message: '用户资料更新成功' });
    } catch (error) {
        console.error('更新用户资料错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 获取用户学习统计
router.get('/stats', authenticateToken, async (req, res) => {
    try {
        // 获取总学习单词数
        const [wordCount] = await promisePool.query(
            'SELECT COUNT(*) as total FROM user_learning_records WHERE user_id = ?',
            [req.user.userId]
        );

        // 获取今日学习情况（简化版）
        const today = new Date().toISOString().split('T')[0];
        const [todayStats] = await promisePool.query(
            `SELECT COUNT(*) as today_learned 
             FROM user_learning_records 
             WHERE user_id = ? AND DATE(created_at) = ?`,
            [req.user.userId, today]
        );

        res.json({
            total_words_learned: wordCount[0].total,
            today_learned: todayStats[0].today_learned,
            current_streak: 0, // 简化处理
            weekly_progress: [] // 简化处理
        });
    } catch (error) {
        console.error('获取用户统计错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

module.exports = router;