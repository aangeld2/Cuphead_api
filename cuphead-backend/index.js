const express = require('express');
const mysql = require('mysql2/promise'); 
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');
const path = require('path');


dotenv.config();


const app = express();


const PORT = process.env.PORT || 3000;


app.use(morgan('dev')); 
app.use(cors()); 
app.use(express.json()); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


let conexion;
(async () => {
    try {
        conexion = await mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
        });
        console.log('Conexión exitosa a la base de datos');
    } catch (err) {
        console.error('Error al conectar con la base de datos:', err);
        process.exit(1); 
    }
})();


app.use((req, res, next) => {
    req.db = conexion;
    next();
});


const usuarioRoutes = require('./routes/usuarioRoutes');
const personajesRoutes = require('./routes/personajesRoutes');
const comentarioRoutes = require('./routes/comentarioRoutes'); 

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/personajes', personajesRoutes);
app.use('/api/comentarios', comentarioRoutes); 


app.use(express.json());


app.get('/', (req, res) => {
    res.send({ message: '¡Bienvenido a la API!' });
});


app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).send({ message: 'Error interno del servidor' });
});


app.use((req, res) => {
    res.status(404).send({ message: 'Ruta no encontrada' });
});


app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
