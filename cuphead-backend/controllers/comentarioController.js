const mysql = require('mysql2/promise'); 


const conexion = mysql.createPool({
    host: 'localhost',       
    user: 'root',           
    password: '',           
    database: 'actores',    
});

const comentarioController = {
    async addComment(req, res) {
        try {
            const { idpersonaje, iduser, comentario } = req.body;
    
            
            if (!idpersonaje || !iduser || !comentario.trim()) {
                return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios' });
            }
    
            const sql = 'INSERT INTO comentarios (idpersonaje, iduser, comentario) VALUES (?, ?, ?)';
            const [results] = await conexion.execute(sql, [idpersonaje, iduser, comentario.trim()]);
    
            res.status(201).json({ 
                success: true, 
                message: 'Comentario agregado correctamente', 
                data: { id: results.insertId, idpersonaje, iduser, comentario } 
            });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    },
    

    async getCommentsByCharacter(req, res) {
        try {
            const { idpersonaje } = req.params;
            console.log(idpersonaje)

            if (!idpersonaje || isNaN(idpersonaje)) {
                return res.status(400).json({ success: false, message: 'El ID del personaje es inválido' });
            }

            const sql = `
                SELECT c.idcomentario, c.comentario, c.fecha, u.username, c.iduser
                FROM comentarios c
                JOIN users u ON c.iduser = u.iduser
                WHERE c.idpersonaje = ?
                ORDER BY c.fecha DESC
            `;

            const [results] = await conexion.execute(sql, [idpersonaje]);

            res.status(200).json({ success: true, data: results });
        } catch (error) {
            console.error('Error en el servidor:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    },

    async getAllComments(req, res) {
        try {
            const sql = `
                SELECT 
                    c.idcomentario, 
                    c.comentario, 
                    c.fecha, 
                    u.username AS usuario, 
                    c.iduser, 
                    p.nombre AS personaje, 
                    c.idpersonaje
                FROM comentarios c
                JOIN users u ON c.iduser = u.iduser
                JOIN personaje p ON c.idpersonaje = p.idpersonaje
                ORDER BY c.fecha DESC;
            `;
    
            const [results] = await conexion.execute(sql);
    
            if (!results || results.length === 0) {
                return res.status(404).json({ success: false, message: 'No se encontraron comentarios' });
            }
    
            res.status(200).json({ success: true, data: results });
        } catch (error) {
            console.error('Error al obtener todos los comentarios:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    },

    async deleteCommentById(req, res) {
        try {
            const { idcomentario } = req.params;
    
            // Validación
            if (!idcomentario || isNaN(idcomentario)) {
                return res.status(400).json({ success: false, message: 'El ID del comentario es inválido' });
            }
    
            const sql = `DELETE FROM comentarios WHERE idcomentario = ?`;
            const [result] = await conexion.execute(sql, [idcomentario]);
    
            if (result.affectedRows === 0) {
                return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
            }
    
            res.status(200).json({ success: true, message: 'Comentario eliminado correctamente' });
        } catch (error) {
            console.error('Error al eliminar el comentario:', error);
            res.status(500).json({ success: false, message: 'Error interno del servidor' });
        }
    },


};

module.exports = comentarioController;
