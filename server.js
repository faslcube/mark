const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'cinepresets_secret_key_2025';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Database setup
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error('❌ خطأ في الاتصال بقاعدة البيانات:', err.message);
    } else {
        console.log('✅ تم الاتصال بقاعدة البيانات بنجاح');
    }
});

// Create users table
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`, (err) => {
    if (err) {
        console.error('❌ خطأ في إنشاء جدول المستخدمين:', err.message);
    } else {
        console.log('✅ جدول المستخدمين جاهز');
    }
});

// Create orders table
db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    price REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
)`, (err) => {
    if (err) {
        console.error('❌ خطأ في إنشاء جدول الطلبات:', err.message);
    } else {
        console.log('✅ جدول الطلبات جاهز');
    }
});

// Middleware للتحقق من الـ Token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'غير مصرح - يرجى تسجيل الدخول' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'رمز غير صالح' });
        }
        req.user = user;
        next();
    });
};

// Routes

// 1. تسجيل مستخدم جديد
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, fullName } = req.body;

        // التحقق من البيانات
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'جميع الحقول مطلوبة'
            });
        }

        // التحقق من صحة البريد الإلكتروني
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'البريد الإلكتروني غير صالح'
            });
        }

        // التحقق من طول كلمة المرور
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'
            });
        }

        // تشفير كلمة المرور
        const hashedPassword = await bcrypt.hash(password, 10);

        // إضافة المستخدم إلى قاعدة البيانات
        db.run(
            'INSERT INTO users (username, email, password, full_name) VALUES (?, ?, ?, ?)',
            [username, email, hashedPassword, fullName || ''],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(400).json({
                            success: false,
                            message: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل'
                        });
                    }
                    return res.status(500).json({
                        success: false,
                        message: 'خطأ في التسجيل'
                    });
                }

                // إنشاء Token
                const token = jwt.sign(
                    { id: this.lastID, username, email },
                    JWT_SECRET,
                    { expiresIn: '7d' }
                );

                res.status(201).json({
                    success: true,
                    message: 'تم التسجيل بنجاح',
                    token,
                    user: {
                        id: this.lastID,
                        username,
                        email,
                        fullName: fullName || ''
                    }
                });
            }
        );
    } catch (error) {
        console.error('خطأ في التسجيل:', error);
        res.status(500).json({
            success: false,
            message: 'خطأ في الخادم'
        });
    }
});

// 2. تسجيل الدخول
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'اسم المستخدم وكلمة المرور مطلوبان'
            });
        }

        // البحث عن المستخدم
        db.get(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, username],
            async (err, user) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'خطأ في الخادم'
                    });
                }

                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
                    });
                }

                // التحقق من كلمة المرور
                const isPasswordValid = await bcrypt.compare(password, user.password);

                if (!isPasswordValid) {
                    return res.status(401).json({
                        success: false,
                        message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
                    });
                }

                // إنشاء Token
                const token = jwt.sign(
                    { id: user.id, username: user.username, email: user.email },
                    JWT_SECRET,
                    { expiresIn: '7d' }
                );

                res.json({
                    success: true,
                    message: 'تم تسجيل الدخول بنجاح',
                    token,
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        fullName: user.full_name
                    }
                });
            }
        );
    } catch (error) {
        console.error('خطأ في تسجيل الدخول:', error);
        res.status(500).json({
            success: false,
            message: 'خطأ في الخادم'
        });
    }
});

// 3. الحصول على معلومات المستخدم الحالي
app.get('/api/user', authenticateToken, (req, res) => {
    db.get(
        'SELECT id, username, email, full_name, created_at FROM users WHERE id = ?',
        [req.user.id],
        (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'خطأ في الخادم'
                });
            }

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'المستخدم غير موجود'
                });
            }

            res.json({
                success: true,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    fullName: user.full_name,
                    createdAt: user.created_at
                }
            });
        }
    );
});

// 4. إضافة طلب جديد
app.post('/api/orders', authenticateToken, (req, res) => {
    const { productName, price } = req.body;

    if (!productName || !price) {
        return res.status(400).json({
            success: false,
            message: 'بيانات الطلب غير كاملة'
        });
    }

    db.run(
        'INSERT INTO orders (user_id, product_name, price) VALUES (?, ?, ?)',
        [req.user.id, productName, price],
        function (err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'خطأ في إضافة الطلب'
                });
            }

            res.status(201).json({
                success: true,
                message: 'تم إضافة الطلب بنجاح',
                orderId: this.lastID
            });
        }
    );
});

// 5. الحصول على طلبات المستخدم
app.get('/api/orders', authenticateToken, (req, res) => {
    db.all(
        'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id],
        (err, orders) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'خطأ في الخادم'
                });
            }

            res.json({
                success: true,
                orders
            });
        }
    );
});

// 6. تسجيل الخروج (من جانب العميل فقط - حذف الـ Token)
app.post('/api/logout', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'تم تسجيل الخروج بنجاح'
    });
});

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'register.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════╗
║                                                ║
║     🎬 CinePresets Store Backend Server       ║
║                                                ║
║     🚀 Server running on port ${PORT}           ║
║     🌐 http://localhost:${PORT}                 ║
║                                                ║
║     📝 API Endpoints:                          ║
║        POST /api/register                      ║
║        POST /api/login                         ║
║        GET  /api/user                          ║
║        POST /api/orders                        ║
║        GET  /api/orders                        ║
║                                                ║
╚════════════════════════════════════════════════╝
    `);
});
