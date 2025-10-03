require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL)
.then(() =>{
    console.log("Mogodb atlas is connected");
})
.catch((error) =>{
    console.log(error.message);
})
