const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const userController = require('../controllers/usuario');


router.get('/user/:id', userController.getUserById);
router.get('/', auth.Auth, userController.getAllUsers); 
router.post('/register', userController.register); 
router.post('/login', userController.login); 
router.put('/update/:id', auth.Auth, userController.updateUser); 
router.delete('/delete/:id', auth.Auth, userController.delete); 
router.post('/crear',auth.Auth ,userController.crearUsuario);



module.exports = router;
