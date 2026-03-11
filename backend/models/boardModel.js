const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
    boardName:{
        type:String,
        required:true
    },
    columns:{
        todo:[
            {
                type:mongoose.Schema.Types.ObjectId,
                ref:"task"
            }
        ],
        progress:[{
            type:mongoose.Schema.Types.ObjectId,
            ref:"task"
        }],
        done:[{
            type:mongoose.Schema.Types.ObjectId,
            ref:"task"
        }]
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user',
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
}); 

const boardModel = mongoose.model("board" , boardSchema);

module.exports ={
    boardModel
}