var jwt = require("jsonwebtoken");
var moment = require('moment');
var secret = process.env.JWT_SECRET;  
const personajeController = require('../controllers/personajes');


exports.Auth = function(req, res, next) {
    
    if (!req.headers.authorization) {
        return res.status(403).send({ message: "Falta el token de autorización" });
    }

   
    var token = req.headers.authorization.split(" ")[1]; 

    try {
        
        var payload = jwt.verify(token, secret); 
        console.log(payload.id);

        
        if (payload.exp <= moment().unix()) {
            return res.status(401).send({ message: "Token expirado" });
        }
    } catch (err) {
        return res.status(401).send({ message: "Token inválido" });
    }

    
    req.user = payload;

    
    next();
};


exports.savePersonaje = function(req, res, next) {
    
    personajeController.savePersonaje(req, res, next);
};