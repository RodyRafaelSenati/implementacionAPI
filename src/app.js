const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');

require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

// rutas
app.use('/api/users', require('./routes/userRoutes'));

app.get('/', (req, res) => {
    res.send("API funcionando 🚀");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});