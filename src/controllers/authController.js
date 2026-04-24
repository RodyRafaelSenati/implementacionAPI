const { poolPromise, sql } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    const { nombre, email, password } = req.body || {};

    if (!email || !password || !nombre) {
        return res.status(400).json({ error: "Nombre, email y password son requeridos" });
    }

    try {
        const pool = await poolPromise;

        // Verificar si el usuario ya existe
        const checkUser = await pool.request()
            .input('email', sql.VarChar, email)
            .query("SELECT * FROM Users WHERE email = @email");

        if (checkUser.recordset.length > 0) {
            return res.status(400).json({ error: "El usuario ya está registrado" });
        }

        const hashed = await bcrypt.hash(password, 10);

        const result = await pool.request()
            .input('nombre', sql.NVarChar, nombre)
            .input('email', sql.NVarChar, email)
            .input('password', sql.NVarChar, hashed)
            .query("INSERT INTO Users (nombre, email, password) OUTPUT INSERTED.id, INSERTED.nombre, INSERTED.email VALUES (@nombre, @email, @password)");

        res.json({ message: "Usuario registrado con éxito", user: result.recordset[0] });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({ error: "Email y password son requeridos en el cuerpo JSON" });
    }

    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('email', sql.VarChar, email)
            .query("SELECT * FROM Users WHERE email = @email");

        if (result.recordset.length === 0) {
            return res.status(400).json({ error: "Usuario no existe" });
        }

        const user = result.recordset[0];

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            return res.status(400).json({ error: "Password incorrecto" });
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({ token });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { register, login };