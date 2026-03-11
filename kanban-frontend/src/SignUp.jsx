import React, { useEffect } from 'react'
import {Link  , useNavigate} from 'react-router-dom'
import {useRef , useState } from 'react';
import { emailChecker } from '../utils/emailValidator.js';
import { passwordValidator } from '../utils/passwordValidator.js';


function SignUp(){
  const [userInputData , setUserInputData] = useState({
    name :"",
    emailAddress:"",
    password:"",
  });
  const [isLoading , setIsLoading] = useState(false);
  const navigate = useNavigate();
 
  const[showPassword , setShowPassword] = useState("Show");
  const [warningMessage , setWarningMessage] = useState("");
  const [passwordWarningMessage , setPasswordWarningMessage] = useState(true);

  const [otpSent , setOtpSent] = useState(false);
  const [otp , setOtp] = useState("");
  const [wrongOtp , setWrongOtp] = useState(false);


  useEffect(()=>{
    async function createUser(){
      const res = await fetch("http://localhost:3000/create-user" , {
        method:"POST",
        headers:{
          'Content-Type':"application/json"
        },
        body:JSON.stringify({emailAddress:userInputData.emailAddress , password:userInputData.password , userName:userInputData.name})
      });

      const parsedResponse = await res.json();

      return parsedResponse?.success;
    }
    async function verifyOtp(){
      const res = await fetch("http://localhost:3000/verify-otp" , {
        method:"POST",
        headers:{
          'Content-Type':"application/json"
        },
        body:JSON.stringify({email:userInputData.emailAddress , otp:otp})
      });

      const data = await res.json();
      let userCreated = false;
      if(data.success){
        userCreated = await createUser();
      }else{
        setWrongOtp(true);
      }

      if (userCreated) {
        navigate("/create-board");
      }

    }
    if(otp.length === 4){
      verifyOtp();
    }
  } , [otp]);


  return (
    <div className='containers'>
      <h1 className="page-name">Kanban board</h1>
      <form id="container" onSubmit={async (e)=>{
            e.preventDefault();
            if(!emailChecker(userInputData.emailAddress)){
              setWarningMessage("Enter a valid email id");
              e.preventDefault();
              return;
            }

            if(!passwordValidator(userInputData.password)){
              setPasswordWarningMessage("Minimum 8 characters, no spaces.");
              e.preventDefault();
              return;
            }

            try{
              setIsLoading(true);
              const response = await fetch("http://localhost:3000/send-otp" , {
                method:"POST" , 
                headers:{
                  "Content-Type":"application/json"
                },
                body: JSON.stringify({
                  email: userInputData.emailAddress
                })
              })

              const parsedResponse = await response.json();
              console.log(parsedResponse.message);
              
              setOtpSent(true);
            }catch(err){
              console.error(err);
              alert("Something went wrong");
            }finally{
              setIsLoading(false);
            }
            
            
          }}>
        <div style={
          {
            fontWeight:'bold',
            color:'black',
            margin:'auto',
            width:'fit-content',
            marginBottom:'20px',
            fontSize:'larger'
          }
        }>Sign Up</div>
        <div>
          <label className='heading'>Full name</label>
          <input 
          placeholder='Enter your name'
          className="display-block" 
          type='text'
          required
          value={userInputData.name}
          onChange={(e)=>{
            setUserInputData({
              ...userInputData ,
              name:e.target.value
            })
          }}  
          ></input>
        </div>
        <div>
          <label className='heading'>Email address</label>
          <input 
          placeholder='Enter your email id'
          className="display-block" 
          type='text'
          required
          value={userInputData.emailAddress}
          onChange={(e)=>{
            setUserInputData({
              ...userInputData,
              emailAddress:e.target.value
            });

            
            emailChecker(e.target.value)?setWarningMessage(""):setWarningMessage("Enter a valid email id");
            
          }}  
          ></input>

          {warningMessage  && 
            <div className='warning centering'>
              {warningMessage}
            </div>
          }

        </div> 
        <div>
          <label 
          style={{
            display:'block'
          }}
          className='heading'>Password</label>
          <div style={{
            display:'flex',
            justifyContent:'space-between',
            alignItems:'center',
            width:'fit-content',
            height:'fit-content',
          }}>
            <input 
            style={{
              display:'inline',
              width:"70%"
            }}
            className="display-block" 
            type={showPassword ? "password" : "text"}
            placeholder="Enter a password"
            required
            value={userInputData.password}
            onChange={(e)=>{
              setUserInputData({
                ...userInputData ,
                password:e.target.value
              })
              passwordValidator(e.target.value)?setPasswordWarningMessage(""):setPasswordWarningMessage("Minimum 8 characters, no spaces.")
            }} 
            ></input>
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              className='password-hider'
              
            >
              {showPassword ? "Show" : "Hide"}
            </button>
          </div>
        </div>
        {passwordWarningMessage && 
            <div className='warning centering'>
              {passwordWarningMessage}
            </div>
        }

        {otpSent &&
            <div>
                <label className='heading'>Otp</label>
                <input 
                    value={otp}
                    onChange={(e)=> setOtp(e.target.value)}
                    placeholder='Enter the otp sent to your device'
                    className="display-block" 
                    type='text' 
                ></input>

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
                try{
                  setIsLoading(true);
                  const response = await fetch("http://localhost:3000/send-otp" , {
                    method:"POST" , 
                    headers:{
                      "Content-Type":"application/json"
                    },
                    body: JSON.stringify({
                      email: userInputData.emailAddress
                    })
                  })

                  const parsedResponse = await response.json();
                  console.log(parsedResponse.message);
                  
                  setOtpSent(true);
                }catch(err){
                  console.error(err);
                  alert("Something went wrong");
                }finally{
                  setIsLoading(false);
                }

              }}>
              resend otp ?
            </span>
          </div>
        }

        <div style={
          {
            margin:'auto',
            width:'fit-content'
          }
        }>
          <button 
          className="btn login-btn"
          disabled={isLoading}
          >
            {isLoading ? "Sending OTP....":"Sign Up"}
          </button>
        </div>
        
        <div style={{
          width:'fit-content',
          margin:'auto'
        }}>
          <label>
            Already registered ? <Link to='/' id='sign-up'>Login</Link>
          </label>
        </div>
        
      </form>
    </div>
  );
}
export default SignUp;