const express = require('express');
const mongoose = require('mongoose');
const sendEmail = require("./utils/nodemailer.js");
const {userModel} = require('./models/userModel.js');
const {boardModel} = require('./models/boardModel.js');
const {taskModel} = require("./models/taskModel.js");
const {getDatabase} = require("./utils/db.js");
const cors = require('cors');
const app = express();
const otpStore = new Map();

app.use(cors());
app.use(express.json());

app.post("/send-otp", async (req, res) => {
  const otp = Math.floor(1000 + Math.random() * 9000);
  const { email } = req.body;

  otpStore.set(email, otp);

  await sendEmail(email, "OTP Verification", `Your OTP is ${otp}`);
    console.log("otp sent:"+otp);
  res.json({ message: "OTP sent" });
});

app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (otpStore.get(email) == otp) {
    otpStore.delete(email);
    console.log("success");
    return res.json({ success: true });
    
  }

  res.status(400).json({ success: false });
});

app.post("/change-password", async (req, res) => {
  try {
      const { emailAddress, password } = req.body;

      if (!emailAddress || !password) {
          return res.status(400).json({ success: false, message: "emailAddress and password are required" });
      }

      
      const result = await userModel.updateOne(
          { emailAddress: emailAddress },
          { $set: { password: password } }
      );

      if (result.modifiedCount === 0) {
          return res.status(404).json({ success: false, message: "User not found or password unchanged" });
      }

      res.json({ success: true, message: "Password updated successfully" });

  } catch (err) {
      console.error("Error changing password:", err);
      res.status(500).json({ success: false, message: "Internal server error" });
  }
});


app.post("/create-user" , async (req , res)=>{
    const userData = req.body;

    const user = new userModel(userData);

    await user.save();

    res.json({success:true});
});

app.post("/login" , async (req , res)=>{
    const {emailAddress , password} = req.body;

    const user  = await userModel.find({"emailAddress" : emailAddress});

    //console.log(user[0] , user[0].password == password);

    if(user[0].password === password){
        return res.json({success:true , reason:"Correct password" , userId:user[0]._id});
    }else if(user[0].password !== password){
        return res.json({success:false , reason:"Wrong password"});
    }

    if(!user.length){
        return res.json({success:false , reason:"No user found"});
    }

});

app.post("/create-board" , async (req , res)=>{
    const {userId , boardName} = req.body;

    const board = new boardModel({
        userId,
        boardName
    });

    await board.save();

    await userModel.updateOne({_id:userId} , {$push :{"boardIds":board._id}});

    return res.json({success:true , boardId:board._id});
});

app.post("/add-task" , async (req , res)=>{
  const taskData = req.body;

  const task = new taskModel(taskData);

  await task.save();

  await boardModel.updateOne({"_id":taskData.boardId} , {$addToSet:{[`columns.${taskData.status}`]:task._id}});

  res.json({success:true , task:task});
});

app.post('/get-board-data' , async(req , res)=>{
  const {boardId} = req.body;

  const boardData = await boardModel.findById(boardId).populate("columns.todo").populate("columns.progress").populate("columns.done");

  res.json(boardData);
});

app.post('/update-task' , async(req ,res)=>{
  const {boardId , taskId , currentColumn , previousColumn} = req.body;
  
  const taskObjectId = new mongoose.Types.ObjectId(taskId);

  await boardModel.updateMany({"_id":boardId} , {$pull:{[`columns.${previousColumn}`]:taskObjectId} , $addToSet:{[`columns.${currentColumn}`]:taskObjectId}});

  await taskModel.updateOne({"_id":taskObjectId} , {"status":currentColumn});

  console.log("task updated");

  res.json({success:true});
});

app.post("/delete-task" , async (req , res)=>{
  const { boardId, taskId, column } = req.body;

  const taskObjectId = new mongoose.Types.ObjectId(taskId);

  await boardModel.updateOne(
    { _id: boardId },
    { $pull: { [`columns.${column}`]: taskObjectId } }
  );

  await taskModel.deleteOne({ _id: taskObjectId });

  res.json({ success: true });
  console.log("task deleted");
});

app.post("/get-board-names", async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await userModel
      .findById(userId)
      .populate("boardIds", "boardName");

    res.json({
      success: true,
      boards: user.boardIds
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});


(async () => {
  try {
    await getDatabase();
    
    app.listen(3000, () => {
      console.log("Server is listening at port 3000");
    });
  } catch (err) {
    console.error("Failed to start server:", err);
  }
})();