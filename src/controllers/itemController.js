const { poolPromise, sql } = require('../config/db');

const getItems = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT * FROM items");
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getItem = async (req, res) => {
    const { id } = req.params;
    try {
        const pool = await poolPromise;
        if (!pool) throw new Error("No se pudo establecer conexión con la base de datos");

        const result = await pool.request()
            .input('id', sql.Int, id)
            .query("SELECT * FROM items WHERE id = @id");
        
        if (result.recordset.length === 0) return res.status(404).json({ message: "Item no encontrado" });
        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createItem = async (req, res) => {
    const { nombre, descripcion, estado } = req.body || {};

    if (!nombre) {
        return res.status(400).json({ error: "El nombre es obligatorio" });
    }

    const estadoFinal = estado || 'Activo';

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('nombre', sql.NVarChar, nombre)
            .input('descripcion', sql.NVarChar, descripcion)
            .input('estado', sql.NVarChar, estadoFinal)
            .query("INSERT INTO items (nombre, descripcion, estado) OUTPUT INSERTED.* VALUES (@nombre, @descripcion, @estado)");
        
        res.status(201).json({ message: "Item creado con éxito", item: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateItem = async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, estado } = req.body || {};

    if (!nombre) {
        return res.status(400).json({ error: "El nombre es obligatorio para actualizar" });
    }

    const estadoFinal = estado || 'Activo';

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('nombre', sql.NVarChar, nombre)
            .input('descripcion', sql.NVarChar, descripcion)
            .input('estado', sql.NVarChar, estadoFinal)
            .query("UPDATE items SET nombre = @nombre, descripcion = @descripcion, estado = @estado OUTPUT INSERTED.* WHERE id = @id");

        if (result.rowsAffected[0] === 0) return res.status(404).json({ message: "Item no encontrado" });
        res.json({ message: "Item actualizado", item: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteItem = async (req, res) => {
    const { id } = req.params;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query("DELETE FROM items WHERE id = @id");

        if (result.rowsAffected[0] === 0) return res.status(404).json({ message: "Item no encontrado" });
        res.json({ message: "Item eliminado" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getItems,
    getItem,
    createItem,
    updateItem,
    deleteItem
};