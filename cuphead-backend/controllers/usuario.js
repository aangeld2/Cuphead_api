const conn = require('mysql'); 
const bcrypt = require("bcryptjs");
const jwt = require('../services/jwt');



const conexion = conn.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

module.exports = {
  
  
  async updateUser(req, res) {
    try {

        console.log('ID recibido:', req.params.id); 
        console.log('Datos recibidos:', req.body);
        
        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'No tienes permisos para realizar esta acción.' });
        }

        const { username, password, role } = req.body;
        const { id } = req.params;

        
        if (!id || isNaN(id)) {
            return res.status(400).json({ success: false, message: 'El ID es obligatorio y debe ser un número válido.' });
        }

        if (!username || !role) {
            return res.status(400).json({ success: false, message: 'El nombre de usuario y el rol son obligatorios.' });
        }

        if (!['admin', 'user'].includes(role)) {
            return res.status(400).json({ success: false, message: 'El rol debe ser "admin" o "user".' });
        }

        
        const checkUserSql = 'SELECT iduser FROM users WHERE iduser = ?';
        conexion.query(checkUserSql, [id], async (err, results) => {
            if (err) {
                console.error('Error al verificar el usuario:', err);
                return res.status(500).json({ success: false, message: 'Error al verificar el usuario.' });
            }

            if (results.length === 0) {
                return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
            }

            
            const updates = [];
            const values = [];

            updates.push('username = ?');
            values.push(username);

            if (password) {
                
                const hashedPassword = await bcrypt.hash(password, 10);
                updates.push('password = ?');
                values.push(hashedPassword);
            }

            updates.push('role = ?');
            values.push(role);

            
            values.push(id);

            
            const updateSql = `UPDATE users SET ${updates.join(', ')} WHERE iduser = ?`;
            conexion.query(updateSql, values, (updateErr, updateResults) => {
                if (updateErr) {
                    console.error('Error al actualizar el usuario:', updateErr);
                    return res.status(500).json({ success: false, message: 'Error al actualizar el usuario.' });
                }

                if (updateResults.affectedRows === 0) {
                    return res.status(404).json({ success: false, message: 'Usuario no encontrado para actualizar.' });
                }

                res.status(200).json({ success: true, message: 'Usuario actualizado con éxito.' });
            });
        });
    } catch (error) {
        console.error('Error en el servidor:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor.' });
    }
},



  async delete(req, res) {
    try {
        
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'No tienes permisos para realizar esta acción' });
        }

        const { id } = req.params;
        console.log(req.body)

        
        if (!id || isNaN(id)) {
            return res.status(400).json({ success: false, message: 'ID inválido o no proporcionado' });
        }

        
        const sql = 'DELETE FROM users WHERE iduser = ?';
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

  getAll(req, res) {
    
    someDatabaseFunction((err, results) => {
      if (err) {
        console.error('Error:', err);
        return res.status(500).send({ message: 'Intenta más tarde' });
      }
      console.log('Resultados:', results);
      return res.status(200).send({ data: results });
    });
  },
  

  
  register(req, res) {
    const data = req.body;
    const password = data.password;
    const username = data.username;

    const saltRounds = 10; 

    bcrypt.hash(password, saltRounds, function(err, hash) {
        if (err) {
            console.log(err);
            return res.status(500).send({ message: 'Intenta más tarde' });
        }
        
        const sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
        conexion.query(sql, [username, hash], function(err, results) {
            if (err) {
                console.log(err);
                return res.status(500).send({ message: 'Intenta más tarde' });
            }
            
            res.status(201).send({ message: 'Usuario creado' });
        });
    });
    
  },

  crearUsuario(req, res) {
    
    const { username, password, role } = req.body; 

    
    if (req.user.role !== 'admin') {
        return res.status(403).send({ message: 'Solo los administradores pueden crear nuevos usuarios' });
    }

    
    if (!username || !password || !role) {
        return res.status(400).send({ message: 'Faltan campos obligatorios: username, password o rol' });
    }

    
    const rolesPermitidos = ['admin', 'user'];
    if (!rolesPermitidos.includes(role)) {
        return res.status(400).send({ message: 'El rol debe ser "admin" o "user"' });
    }

    const saltRounds = 10; 

    
    bcrypt.hash(password, saltRounds, function (err, hash) {
        if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Ocurrió un error al procesar la contraseña' });
        }

        const sql = 'INSERT INTO users (username, password, role) VALUES (?, ?, ?)';
        conexion.query(sql, [username, hash, role], function (err, results) {
            if (err) {
                console.error(err);
                return res.status(500).send({ message: 'Error al guardar el usuario en la base de datos' });
            }

            res.status(201).send({ message: 'Usuario creado con éxito' });
        });
    });
},




  /**
   * **LOGIN**
   * Autenticación de usuario
   * @param {Request} req
   * @param {Response} res
   */
  async login(req, res) {
    const { username, password } = req.body;
    console.log("Datos recibidos en login:", req.body);
  
    try {
      const sql = 'SELECT * FROM users WHERE username = ?';
  
      
      const results = await new Promise((resolve, reject) => {
        conexion.query(sql, [username], (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });
  
      console.log("Usuario encontrado:", results);
  
      
      if (!results || results.length === 0) {
        console.log("Usuario no encontrado");
        return res.status(404).send({ message: "Usuario no encontrado" });
      }
  
      const user = results[0];
  
      
      const isPasswordValid = await new Promise((resolve, reject) => {
        bcrypt.compare(password, user.password, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
  
      if (!isPasswordValid) {
        console.log("Contraseña incorrecta");
        return res.status(401).send({ message: "Contraseña incorrecta" });
      }
  
      

      const token = jwt.createToken(user);
      res.status(200).send({ message: "Login exitoso", token, role: user.role });

   
  
    } catch (err) {
      console.error("Error en el login:", err);
      return res.status(500).send({ message: "Error en el servidor. Intenta más tarde." });
    }
  },
  
  

  getAllUsers(req, res) {
    if (req.user.role === 'admin') {
      const sql = 'SELECT * FROM users';
      conexion.query(sql, function(err, results) {
        if (err) {
          console.log(err);
          return res.status(500).send('Intenta más tarde');
        }
        console.log(results);
        res.status(200).send({ data: results });
      });
    } else {
      const sql = 'SELECT * FROM users WHERE iduser =?';
      conexion.query(sql, [req.user.id], function(err, results) {
        if (err) {
          console.log(err);
          return res.status(500).send('Intenta más tarde');
        }
        console.log(results);
        res.status(200).send({ data: results });
      });
    }
  },

  
  getUserById(req, res){
    const iduser = req.params.id;
    const sql = 'SELECT username FROM users WHERE iduser = ?';

    conexion.query(sql, [iduser], (err, results) => {
      if (err) {
        return res.status(500).send({ message: 'Error al obtener el usuario' });
      }
      if (results.length === 0) {
        return res.status(404).send({ message: 'Usuario no encontrado' });
      }

      res.status(200).send({ username: results[0].username });
    });
  }

};