const mongoose = require('mongoose');

async function getDatabase(){
    await mongoose.connect("mongodb://localhost:27017/kanban").then(()=>{
        console.log("Database connected");
    }).catch((err)=>{
        console.log("Database not connected"+err);
    })

}

module.exports = {
    getDatabase
}