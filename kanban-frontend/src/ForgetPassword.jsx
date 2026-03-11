import React from 'react'
import {useState , useEffect} from 'react'
import { passwordValidator } from '../utils/passwordValidator';
import { useParams , useNavigate } from 'react-router-dom';


function ForgetPassword() {
    const [isHide , setIsHide] = useState(true);
    const [loginDetails , setLoginDetails] = useState({
        password:"",
        otp:""
      });
    const [passwordWarning , setPasswordWarning] = useState("");
    const {emailAddress} = useParams();
    const navigate = useNavigate();
    const [wrongOtp , setWrongOtp] = useState(false);
    const [validOtp , setValidOtp] =useState("");
    const [isSending , setIsSending] = useState(false);

    useEffect(()=>{

        async function sendOtp(){
            await fetch("http://localhost:3000/send-otp" ,{
                method:"POST" , 
                headers:{
                "Content-Type":"application/json"
                },
                body: JSON.stringify({
                email:emailAddress
                })
            });
        }

        if(emailAddress){
            sendOtp();
        }

    } , [emailAddress])

    
  return (
    <div className='containers'>
        <h1 className="page-name">Reset password</h1>
        <div id="container">
            <div>
                <label className="heading">New password</label>
                <div className="login-password-container">
                    <input
                    type={isHide?"password":"text"}
                    placeholder='Enter a new password'
                    className="display-block login-password-input"
                    onChange={(e)=>{
                        const updated = {...loginDetails};
                        updated.password = e.target.value,
                        setLoginDetails(updated);
        
                        if(!passwordValidator(e.target.value)){
                        setPasswordWarning("Minimum 8 characters, no spaces.");
                        }else{
                        setPasswordWarning("");
                        }
                    }}
                    >
                    </input>
                    <button className="password-hider " onClick={()=> setIsHide(prev => !prev)}>{isHide?"Show":"Hide"}</button>
                </div>
                {passwordWarning &&
                    <div className="warning centering login-warning">
                    {passwordWarning}
                    </div>
                }
            </div>
            <div>
                <label className="heading">Otp</label>
                <input
                placeholder='Enter the otp sent to your device'
                className="display-block otp-input"
                type='number'
                onChange={(e)=>{
                    const updated = {
                        ...loginDetails,
                        otp:e.target.value
                    }
                    setLoginDetails(updated);

                    if(e.target.value.length !== 4){
                        setValidOtp("Enter a 4 digit number");
                    }else{
                        setValidOtp("");
                    }
                }}>
                </input>
            </div>
            {validOtp &&
                <div className="warning centering login-warning">
                {validOtp}
                </div>
            }
            {wrongOtp &&
                <div className="centering">
                    Wrong otp 
                    <span 
                    style={{marginLeft:'5px'}}
                    className ="forget-password"
                    onClick={async ()=>{
                                    
                        setWrongOtp(false);
                        setIsSending(true);
                        try{
                        
                        const response = await fetch("http://localhost:3000/send-otp" , {
                            method:"POST" , 
                            headers:{
                            "Content-Type":"application/json"
                            },
                            body: JSON.stringify({
                            email:emailAddress
                            })
                        })

                        const parsedResponse = await response.json();
                        alert(parsedResponse.message);
                        
                        
                        }catch(err){
                        console.error(err);
                        alert("Something went wrong");
                        }finally{
                            setIsSending(false);
                        }

                    }}>
                    resend otp ?
                    </span>
                </div>
            }
            <button style={{display:'block' , margin:'auto' , marginTop:'20px' , backgroundColor:'black' , color:'white'}} className="btn"
            disabled={isSending}
            onClick={async ()=>{

                if(!passwordValidator(loginDetails.password)){
                    setPasswordWarning("Minimum 8 characters, no spaces.");
                    return;
                }

                if(loginDetails.otp.length !== 4){
                    setValidOtp("Enter a 4 digit number");
                    return
                }
                const res = await fetch("http://localhost:3000/verify-otp" , {
                    method:"POST",
                    headers:{
                    'Content-Type':"application/json"
                    },
                    body:JSON.stringify({email:emailAddress , otp:loginDetails.otp})
                });

                const data = await res.json();
                if(data.success){
                    const res = await fetch('http://localhost:3000/change-password' , {
                        method:"POST" ,
                        headers:{
                            'Content-Type':'application/json'
                        },
                        body:JSON.stringify({
                            emailAddress:emailAddress,
                            password:loginDetails.password
                        })
                    })

                    const parsedResponse = await res.json();
                    if(parsedResponse.success === true){
                        alert(parsedResponse.message);
                        navigate("/");
                    }

                }else{
                    setWrongOtp(true);
                }
            }}
            >{isSending?"Sending otp...":"Change password"}</button>
        </div>
            
            
        
    </div>

    
  )
}

export default ForgetPassword