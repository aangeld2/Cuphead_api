const express = require('express');
const router = express.Router();
const personajeController = require("../controllers/personajes"); 
const multer = require('multer');
const auth = require('../middlewares/auth');



const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); 
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname); 
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const fileExt = file.mimetype.split('/')[1].toLowerCase();
        const allowedTypes = ['jpg', 'jpeg', 'png', 'gif'];
        if (allowedTypes.includes(fileExt)) {
            cb(null, true);
        } else {
            cb(new Error('Formato de archivo no permitido. Usa: JPG, JPEG, PNG o GIF.'));
        }
    },
    limits: { fileSize: 2 * 1024 * 1024 } 
});


router.post('/save',auth.Auth, upload.single('imagen'), personajeController.savePersonaje); 
router.put('/update/:id',auth.Auth, upload.single('imagen'), personajeController.updatePersonaje); 
router.delete('/delete/:id',auth.Auth, personajeController.deletePersonaje); 
router.get("/getall",personajeController.getAllPersonajes);
router.get('/buscar/:nombre', personajeController.getByName);
router.get('/id/:id', personajeController.getCharacterById); 



router.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).send({ message: 'Error al subir la imagen: ' + err.message });
    } else if (err) {
        return res.status(400).send({ message: err.message });
    }
    next();
});

module.exports = router;
