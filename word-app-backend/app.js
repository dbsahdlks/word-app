const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/config');

const app = express();

// 中间件
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// 健康检查路由
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: '百词斩后端服务运行正常',
        timestamp: new Date().toISOString()
    });
});

// API路由（稍后添加）
app.use('/api/auth', require('./routes/auth'));
app.use('/api/words', require('./routes/words'));
app.use('/api/study', require('./routes/study'));
app.use('/api/users', require('./routes/users'));

// 404处理 
app.use((req, res) => {
    res.status(404).json({ error: '接口不存在' });
});

// 错误处理
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: '服务器内部错误' });
});

const PORT = config.port;
app.listen(PORT, () => {
    console.log(`🚀 百词斩后端服务启动成功！`);
    console.log(`📍 服务地址: http://localhost:${PORT}`);
    console.log(`📊 环境: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;