const conn = require('mysql'); 
const fs = require('fs');
const path = require('path');

const conexion = conn.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
});

module.exports = {
    async savePersonaje(req, res) {
        try {
            
            if (req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'No tienes permisos para realizar esta acción' });
            }

            const { nombre, descripcion } = req.body;

            
            if (!nombre || !descripcion) {
                return res.status(400).json({ success: false, message: 'El nombre y la descripción son obligatorios' });
            }

            let imagen = 'sin imagen';
            if (req.file) {
                const file = req.file;
                const fileExt = file.filename.split('.').pop().toLowerCase();

                if (['jpg', 'jpeg', 'png', 'gif'].includes(fileExt)) {
                    imagen = file.filename;
                } else {
                    return res.status(400).json({ success: false, message: 'Formato de archivo no permitido' });
                }
            }

            
            const sql = 'INSERT INTO personaje (nombre, descripcion, imagen) VALUES (?, ?, ?)';
            conexion.query(sql, [nombre, descripcion, imagen], (err, results) => {
                if (err) {
                    console.error('Error al guardar el personaje:', err);
                    return res.status(500).json({ success: false, message: 'Error al guardar el personaje' });
                }
                res.status(201).json({ success: true, message: 'Personaje creado con éxito', personajeId: results.insertId });
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
    },

    async updatePersonaje(req, res) {
        try {
            
            if (req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'No tienes permisos para realizar esta acción' });
            }

            const {nombre, descripcion } = req.body;
            const id = req.params.id;
            console.log(id,nombre,descripcion)

            if (!id || isNaN(id)) {
                return res.status(400).json({ success: false, message: 'El ID es obligatorio y debe ser un número' });
             }

            
            if (!nombre || !descripcion) {
                return res.status(400).json({ success: false, message: 'El ID, nombre y descripción son obligatorios' });
            }

            let imagen = null;
            if (req.file) {
                const file = req.file;
                const fileExt = file.filename.split('.').pop().toLowerCase();

                if (['jpg', 'jpeg', 'png', 'gif'].includes(fileExt)) {
                    imagen = file.filename;

                    
                    const sqlSelect = 'SELECT imagen FROM personaje WHERE idpersonaje = ?';
                    conexion.query(sqlSelect, [id], (err, results) => {
                        if (!err && results.length > 0 && results[0].imagen !== 'sin imagen') {
                            fs.unlink(path.join(__dirname, '../uploads', results[0].imagen), (err) => {
                                if (err) console.error('Error al eliminar la imagen anterior:', err);
                            });
                        }
                    });
                } else {
                    return res.status(400).json({ success: false, message: 'Formato de archivo no permitido' });
                }
            }

            
            const sql = imagen
                ? 'UPDATE personaje SET nombre = ?, descripcion = ?, imagen = ? WHERE idpersonaje = ?'
                : 'UPDATE personaje SET nombre = ?, descripcion = ? WHERE idpersonaje = ?';
            const params = imagen ? [nombre, descripcion, imagen, id] : [nombre, descripcion, id];

            conexion.query(sql, params, (err, results) => {
                if (err) {
                    console.error('Error al actualizar el personaje:', err);
                    return res.status(500).json({ success: false, message: 'Error al actualizar el personaje' });
                }

                if (results.affectedRows === 0) {
                    return res.status(404).json({ success: false, message: 'Personaje no encontrado' });
                }

                res.status(200).json({ success: true, message: 'Personaje actualizado con éxito' });
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
    },

    async deletePersonaje(req, res) {
        try {
            
            if (req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'No tienes permisos para realizar esta acción' });
            }

            
            const id = req.params.id;

            
            if (!id || isNaN(id)) {
                return res.status(400).json({ success: false, message: 'ID inválido o no proporcionado' });
            }

            
            const sql = 'DELETE FROM personaje WHERE idpersonaje = ?';
            conexion.query(sql, [id], (err, results) => {
                if (err) {
                    console.error('Error al eliminar el personaje:', err);
                    return res.status(500).json({ success: false, message: 'Error al eliminar el personaje' });
                }

                if (results.affectedRows === 0) {
                    return res.status(404).json({ success: false, message: 'Personaje no encontrado' });
                }

                res.status(200).json({ success: true, message: 'Personaje eliminado con éxito' });
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error en el servidor' });
        }
    },

    async getByName(req, res) {
        try {
            const { nombre } = req.params;

            
            if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
                return res.status(400).json({ success: false, message: 'El nombre es inválido o está vacío' });
            }

            
            const sql = 'SELECT * FROM personaje WHERE nombre LIKE ?';
            conexion.query(sql, [`%${nombre}%`], (err, results) => {
                if (err) {
                    console.error('Error en la consulta SQL:', err);
                    return res.status(500).json({ success: false, message: 'Error al buscar el personaje' });
                }

                if (!results || results.length === 0) {
                    return res.status(404).json({ success: false, message: 'Personaje no encontrado' });
                }

                res.status(200).json({ success: true, data: results });
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    },

    getAllPersonajes(req, res) {
        try {
            const sql = 'SELECT * FROM personaje';
            conexion.query(sql, function (err, results) {
                if (err) {
                    console.error('Error al obtener los personajes:', err);
                    return res.status(500).json({ success: false, message: 'Error al obtener los personajes. Intente más tarde.' });
                }
                res.status(200).json({ success: true, data: results });
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
    },

    async getCharacterById(req, res) {
        try {
            const { id } = req.params;
            
            
            if (!id || isNaN(id)) {
                return res.status(400).json({ success: false, message: 'El ID es inválido o no se proporcionó' });
            }
            
            
            const sql = 'SELECT * FROM personaje WHERE idpersonaje = ?';
            conexion.query(sql, [id], (err, results) => {
                if (err) {
                    console.error('Error en la consulta SQL:', err);
                    return res.status(500).json({ success: false, message: 'Error al buscar el personaje' });
                }
    
                if (!results || results.length === 0) {
                    return res.status(404).json({ success: false, message: 'Personaje no encontrado' });
                }
    
                res.status(200).json({ success: true, data: results[0] }); 
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    },
    
    
};
