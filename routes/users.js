const express = require('express');
const user = express.Router();
const db = require('../config/database');
const jwt = require('jsonwebtoken');

// POST /user/login
user.post("/login", async (req, res, next) => {
    const { user_mail, user_password } = req.body;

    if (!user_mail || !user_password) {
        return res.status(400).json({ 
            code: 400, 
            message: "Campos incompletos: email y contraseña obligatorios" 
        });
    }

    try {
        const query = "SELECT * FROM users WHERE user_mail = ? AND user_password = ?";
        const rows = await db.query(query, [user_mail, user_password]);

        if (rows.length === 1) {
            const user = rows[0];
            const token = jwt.sign(
                {
                    user_id: user.user_id,
                    user_mail: user.user_mail,
                    user_name: user.user_name
                },
                "debugkey",  // Cambiar por variable de entorno en producción
                { expiresIn: '24h' }
            );

            return res.status(200).json({ 
                code: 200, 
                message: "Login exitoso",
                token: token,
                user: {
                    user_id: user.user_id,
                    user_name: user.user_name,
                    user_mail: user.user_mail
                }
            });
        } else {
            return res.status(401).json({ 
                code: 401, 
                message: "Credenciales incorrectas" 
            });
        }
    } catch (error) {
        console.error('Error en login:', error);
        return res.status(500).json({ 
            code: 500, 
            message: "Error del servidor: " + error.message 
        });
    }
});

module.exports = user;