const express = require('express');
const comentarioController = require('../controllers/comentarioController'); 
const router = express.Router();
const auth = require('../middlewares/auth');

router.post('/save', comentarioController.addComment); 
router.delete('/:idcomentario', comentarioController.deleteCommentById);
router.get('/getall',auth.Auth, comentarioController.getAllComments);
router.get('/:idpersonaje',auth.Auth, comentarioController.getCommentsByCharacter);


module.exports = router;
