-- 创建数据库
CREATE DATABASE IF NOT EXISTS word_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE word_app;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(255),
    daily_goal INT DEFAULT 20,
    current_streak INT DEFAULT 0,
    total_words_learned INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 单词表
CREATE TABLE IF NOT EXISTS words (
    id INT AUTO_INCREMENT PRIMARY KEY,
    word VARCHAR(100) NOT NULL,
    pronunciation VARCHAR(100),
    definition TEXT NOT NULL,
    example_sentence TEXT,
    difficulty_level ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
    part_of_speech VARCHAR(50),
    image_url VARCHAR(255),
    audio_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 单词本表
CREATE TABLE IF NOT EXISTS wordbooks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    level ENUM('CET4', 'CET6', 'TOEFL', 'IELTS', 'GRE', 'custom') DEFAULT 'custom',
    total_words INT DEFAULT 0,
    is_public BOOLEAN DEFAULT true,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 单词本-单词关联表
CREATE TABLE IF NOT EXISTS wordbook_words (
    id INT AUTO_INCREMENT PRIMARY KEY,
    wordbook_id INT NOT NULL,
    word_id INT NOT NULL,
    order_index INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wordbook_id) REFERENCES wordbooks(id) ON DELETE CASCADE,
    FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE,
    UNIQUE KEY unique_wordbook_word (wordbook_id, word_id)
);

-- 用户学习记录表
CREATE TABLE IF NOT EXISTS user_learning_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    word_id INT NOT NULL,
    wordbook_id INT NOT NULL,
    status ENUM('learning', 'reviewing', 'mastered') DEFAULT 'learning',
    familiarity_level INT DEFAULT 1,
    review_stage INT DEFAULT 0,
    last_reviewed_at TIMESTAMP NULL,
    next_review_at TIMESTAMP NULL,
    correct_count INT DEFAULT 0,
    wrong_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE,
    FOREIGN KEY (wordbook_id) REFERENCES wordbooks(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_word (user_id, word_id, wordbook_id)
);

-- 学习会话表
CREATE TABLE IF NOT EXISTS study_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    wordbook_id INT NOT NULL,
    session_type ENUM('new', 'review') NOT NULL,
    words_learned INT DEFAULT 0,
    correct_count INT DEFAULT 0,
    total_count INT DEFAULT 0,
    duration_seconds INT DEFAULT 0,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (wordbook_id) REFERENCES wordbooks(id) ON DELETE CASCADE
);

-- 插入示例数据
INSERT IGNORE INTO wordbooks (id, name, description, level, is_public) VALUES
(1, '四级核心词汇', '大学英语四级考试核心词汇', 'CET4', true),
(2, '六级高频词汇', '大学英语六级考试高频词汇', 'CET6', true),
(3, '托福必备词汇', '托福考试必备核心词汇', 'TOEFL', true);

INSERT IGNORE INTO words (word, pronunciation, definition, example_sentence, difficulty_level, part_of_speech) VALUES
('abandon', '/əˈbændən/', '放弃；抛弃', 'She would never abandon her children.', 'beginner', 'verb'),
('ability', '/əˈbɪləti/', '能力；才能', 'He has the ability to explain things clearly.', 'beginner', 'noun'),
('abroad', '/əˈbrɔːd/', '在国外；到国外', 'She''s currently studying abroad.', 'beginner', 'adverb'),
('academic', '/ˌækəˈdemɪk/', '学术的；学院的', 'He pursued an academic career.', 'intermediate', 'adjective'),
('accelerate', '/əkˈseləreɪt/', '加速；加快', 'The car accelerated rapidly.', 'intermediate', 'verb');

-- 将单词关联到单词本
INSERT IGNORE INTO wordbook_words (wordbook_id, word_id, order_index) VALUES
-- 四级词汇关联前3个单词
(1, 1, 1),
(1, 2, 2),
(1, 3, 3),
-- 六级词汇关联第4个单词
(2, 4, 1),
-- 托福词汇关联第5个单词
(3, 5, 1);

-- 更新单词本的单词计数
UPDATE wordbooks SET total_words = (
    SELECT COUNT(*) FROM wordbook_words WHERE wordbook_id = wordbooks.id
);