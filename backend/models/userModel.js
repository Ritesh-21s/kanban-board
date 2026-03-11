const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    userName:{
        type:String,
        required:true
    },
    emailAddress:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    boardIds:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"board"
        }
    ]
})

const userModel = mongoose.model("user" , userSchema);

module.exports ={
    userModel
}