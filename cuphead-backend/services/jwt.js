const jwt = require("jsonwebtoken");
const moment = require("moment");

var secret = process.env.JWT_SECRET; 

exports.createToken = function (user) {
    const payload = {
        sub: user.iduser,       
        role: user.role,        
        name: user.username,    
        iat: moment().unix(),   
        exp: moment().add(1, 'hours').unix() 
    };

    
    return jwt.sign(payload, secret);
};
