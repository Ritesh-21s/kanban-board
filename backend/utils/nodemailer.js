const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service : "gmail",
    auth:{
        user :"riteshdvas@gmail.com",
        pass:"vorg eray gcoj qxlf"
    }
});

const sendEmail = async (to , subject , text)=>{
    await transporter.sendMail({
        from:"riteshdvas@gmail.com",
        to,
        subject,
        text
    });
};


module.exports = sendEmail;