const express = require('express');
const employees = express.Router();
console.log('Router employees cargado correctamente');
const db = require('../config/database');

// POST - Agregar empleado
employees.post("/", async (req, res, next) => {
    const { emp_first_name, emp_last_name, emp_phone, emp_email, emp_address } = req.body;

    if (!emp_first_name || !emp_last_name || !emp_email) {
        return res.status(400).json({ code: 400, message: "Campos obligatorios: nombre, apellidos y correo" });
    }

    try {
        let query = "INSERT INTO employees (emp_first_name, emp_last_name, emp_phone, emp_email, emp_address)";
        query += " VALUES (?, ?, ?, ?, ?)";
        const rows = await db.query(query, [emp_first_name, emp_last_name, emp_phone, emp_email, emp_address]);

        if (rows.affectedRows === 1) {
            return res.status(201).json({ code: 201, message: "Empleado registrado correctamente" });
        }
        return res.status(500).json({ code: 500, message: "Error al insertar empleado" });
    } catch (error) {
        return res.status(500).json({ code: 500, message: "Error: " + error.message });
    }
});

// DELETE - Eliminar empleado por ID o nombre
employees.delete("/:identifier", async (req, res, next) => {
    const identifier = req.params.identifier;
    try {
        const id = parseInt(identifier);
        let query = "", params = [];
        if (!isNaN(id)) {
            query = "DELETE FROM employees WHERE emp_id = ?";
            params = [id];
        } else {
            query = "DELETE FROM employees WHERE emp_first_name = ? OR emp_last_name = ?";
            params = [identifier, identifier];
        }
        const rows = await db.query(query, params);
        if (rows.affectedRows >= 1) {
            return res.status(200).json({ code: 200, message: "Empleado(s) eliminado(s) correctamente" });
        }
        return res.status(404).json({ code: 404, message: "Empleado no encontrado" });
    } catch (error) {
        return res.status(500).json({ code: 500, message: "Error: " + error.message });
    }
});

// PUT - Actualizar todos los campos de un empleado (reemplazo completo)
employees.put("/:identifier", async (req, res, next) => {
    const identifier = req.params.identifier;
    const { emp_first_name, emp_last_name, emp_phone, emp_email, emp_address } = req.body;

    if (!emp_first_name || !emp_last_name || !emp_email) {
        return res.status(400).json({ code: 400, message: "Faltan campos obligatorios" });
    }

    try {
        let query = "UPDATE employees SET emp_first_name=?, emp_last_name=?, emp_phone=?, emp_email=?, emp_address=?";
        const values = [emp_first_name, emp_last_name, emp_phone, emp_email, emp_address];
        
        const id = parseInt(identifier);
        if (!isNaN(id)) {
            query += " WHERE emp_id = ?";
            values.push(id);
        } else {
            query += " WHERE emp_first_name = ? OR emp_last_name = ?";
            values.push(identifier, identifier);
        }
        const result = await db.query(query, values);
        if (result.affectedRows >= 1) {
            return res.status(200).json({ code: 200, message: "Empleado actualizado correctamente" });
        }
        return res.status(404).json({ code: 404, message: "Empleado no encontrado" });
    } catch (error) {
        return res.status(500).json({ code: 500, message: "Error: " + error.message });
    }
});

// PATCH - Actualización parcial (solo campos enviados)
employees.patch("/:identifier", async (req, res, next) => {
    const identifier = req.params.identifier;
    const updates = req.body;
    const allowedFields = ['emp_first_name', 'emp_last_name', 'emp_phone', 'emp_email', 'emp_address'];

    // Filtrar campos válidos
    const filtered = {};
    for (const key of Object.keys(updates)) {
        if (allowedFields.includes(key)) {
            filtered[key] = updates[key];
        }
    }
    if (Object.keys(filtered).length === 0) {
        return res.status(400).json({ code: 400, message: "Envía al menos un campo válido para actualizar" });
    }

    try {
        let query = "UPDATE employees SET ";
        const values = [];
        for (const [key, value] of Object.entries(filtered)) {
            query += `${key} = ?, `;
            values.push(value);
        }
        query = query.slice(0, -2); // quitar última coma
        
        const id = parseInt(identifier);
        if (!isNaN(id)) {
            query += " WHERE emp_id = ?";
            values.push(id);
        } else {
            query += " WHERE emp_first_name = ? OR emp_last_name = ?";
            values.push(identifier, identifier);
        }
        const result = await db.query(query, values);
        if (result.affectedRows >= 1) {
            return res.status(200).json({ code: 200, message: "Empleado actualizado parcialmente" });
        }
        return res.status(404).json({ code: 404, message: "Empleado no encontrado" });
    } catch (error) {
        return res.status(500).json({ code: 500, message: "Error: " + error.message });
    }
});

// GET todos los empleados (o búsqueda por nombre si se pasa query ?name=)
employees.get('/', async (req, res, next) => {
    try {
        const { name } = req.query;
        let query = "SELECT * FROM employees";
        let params = [];
        if (name) {
            query += " WHERE emp_first_name LIKE ? OR emp_last_name LIKE ?";
            params = [`%${name}%`, `%${name}%`];
        }
        const rows = await db.query(query, params);
        return res.status(200).json({ code: 200, message: rows });
    } catch (error) {
        return res.status(500).json({ code: 500, message: "Error: " + error.message });
    }
});

// GET empleado por ID o nombre exacto
employees.get('/:identifier', async (req, res, next) => {
    const identifier = req.params.identifier;
    try {
        const id = parseInt(identifier);
        let query = "", params = [];
        if (!isNaN(id)) {
            query = "SELECT * FROM employees WHERE emp_id = ?";
            params = [id];
        } else {
            query = "SELECT * FROM employees WHERE emp_first_name = ? OR emp_last_name = ?";
            params = [identifier, identifier];
        }
        const rows = await db.query(query, params);
        if (rows.length > 0) {
            return res.status(200).json({ code: 200, message: rows });
        }
        return res.status(404).json({ code: 404, message: "Empleado no encontrado" });
    } catch (error) {
        return res.status(500).json({ code: 500, message: "Error: " + error.message });
    }
});

module.exports = employees;