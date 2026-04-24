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
    const { nombre, email } = req.body || {};

    if (!nombre || !email) {
        return res.status(400).json({ error: "Nombre y email son requeridos" });
    }

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('nombre', sql.NVarChar, nombre)
            .input('email', sql.NVarChar, email)
            .query("INSERT INTO Users (nombre, email) OUTPUT INSERTED.* VALUES (@nombre, @email)");

        res.json({ message: "Usuario creado", user: result.recordset[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteUser = async (req, res) => {
    const { id } = req.params;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query("DELETE FROM Users WHERE id = @id");

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }
        res.json({ message: "Usuario eliminado correctamente" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getUsers, createUser, deleteUser };