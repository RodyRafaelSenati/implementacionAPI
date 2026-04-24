const { poolPromise, sql } = require('../config/db');

const getUsers = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT * FROM Users");
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const createUser = async (req, res) => {
    const { nombre, email } = req.body;

    try {
        await sql.query`
            INSERT INTO Users (nombre, email)
            VALUES (${nombre}, ${email})
        `;

        res.json({ message: "Usuario creado" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getUsers, createUser };