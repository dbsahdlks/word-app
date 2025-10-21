require('dotenv').config();

module.exports = {
    port: process.env.PORT || 3000,
    database: {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    },
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: '7d'
    },
    app: {
        dailyGoal: process.env.DAILY_LEARNING_GOAL || 20
    }
};