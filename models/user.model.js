const mogoose = require('mongoose');
const userSchema = new mogoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    // googleId: {
    //     type: String,
    //     required: false,
    // },
}); 
const User = mogoose.model('User', userSchema);
module.exports = User; 