const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // El token se espera en el header Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ code: 401, message: "Token no proporcionado" });
    }

    const token = authHeader.split(' ')[1]; // Bearer token
    if (!token) {
        return res.status(401).json({ code: 401, message: "Formato de token inválido" });
    }

    try {
        const decoded = jwt.verify(token, "debugkey"); // misma clave usada en login
        req.user = decoded; // guardamos datos del usuario en la request
        next();
    } catch (error) {
        return res.status(401).json({ code: 401, message: "Token inválido o expirado" });
    }
};