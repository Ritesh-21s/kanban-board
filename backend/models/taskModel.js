const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    taskName:{
        type:String,
        required:true
    },
    description:{
        type:String,
        default:""
    },
    status:{
        type:String,
        enum:["todo" , "progress" , "done"],
        default:"todo"
    },
    boardId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"board",
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
});

const taskModel = mongoose.model("task" , taskSchema);

module.exports={
    taskModel
}