import React from 'react'
import {Link} from 'react-router-dom'
import {useState} from 'react'
import { useNavigate } from 'react-router-dom'
import '../css/login.css'
import { emailChecker } from '../utils/emailValidator.js'
import {passwordValidator} from '../utils/passwordValidator.js';
import {useDispatch} from 'react-redux';
import { setUserId , clearUserId } from '../slice/userSlice.js'

function App() {
  const [loginDetails , setLoginDetails] = useState({
    emailAddress:"",
    password:""
  });

  const [emailWarning , setEmailWarning] = useState("");
  const [passwordWarning , setPasswordWarning] = useState("");
  const [isHide , setIsHide] = useState(true);
  const dispatch = useDispatch();

  const [isLoading , setIsLoading] = useState(false);
  const navigate = useNavigate();
  async function findUser(){
    const response = await fetch('http://localhost:3000/login' , {
      method:"POST",
      headers:{
        'Content-Type':'application/json'
      },
      body:JSON.stringify({
        ...loginDetails
      })
    });

    const jsonResponse = await response.json();
    console.log(jsonResponse);

    if(jsonResponse.success){
      dispatch(
        setUserId({userId:jsonResponse.userId})
      );
      localStorage.setItem("userId" , jsonResponse.userId);
      console.log(localStorage.getItem("userId"));
      navigate(`/create-board`);
    }else{
      alert(jsonResponse.reason);
    }
  }
  return (
    <div className='containers'>
      
      <h1 className="page-name">Kanban board</h1>
      <div id="container">
        <div style={
          {
            fontWeight:'bold',
            color:'black',
            margin:'auto',
            width:'fit-content',
            marginBottom:'20px',
            fontSize:'larger'
          }
        }>Login</div>
        <div>
          <label className='heading'>Email address</label>
          <input 
          placeholder='Enter your email id'
          className="display-block" 
          type='text'
          onChange={(e)=>{
            const updated = {...loginDetails};
            updated.emailAddress = e.target.value,
            setLoginDetails(updated);

            if(!emailChecker(e.target.value)){
              setEmailWarning("Enter a valid email id");
            }else{
              setEmailWarning("");
            }
          }}
          ></input>
          {emailWarning &&
            <div className='warning centering'>
              {emailWarning}
            </div>
          }
        </div> 
        <div>
          <label className='heading'>Password</label>
          
          <div className="login-password-container">
            <input 
            placeholder='Enter your password'
            className="display-block login-password-input" 
            type={isHide?"password":"text"}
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
            ></input>
            <button className="password-hider " onClick={()=> setIsHide(prev => !prev)}>{isHide?"Show":"Hide"}</button>
          </div>
          
          <label 
          className="sign-up forget-password"
          onClick={()=>{
            if(!emailChecker(loginDetails.emailAddress)){
              setEmailWarning("Enter a valid email id");
            }else{
              setEmailWarning("");
              navigate(`/change-password/${loginDetails.emailAddress}`);
            }
          }}
          >Forget password ?</label>
          {passwordWarning &&
            <div className="warning centering login-warning">
              {passwordWarning}
            </div>
          }
        </div>
        <div style={
          {
            margin:'auto',
            width:'fit-content'
          }
        }>
          <button 
          className="btn login-btn"
          onClick={async (e)=>{
            if(!emailChecker(loginDetails.emailAddress)){
              setEmailWarning("Enter a valid email id");
              return;
            }
            if(!passwordValidator(loginDetails.password)){
              setPasswordWarning("Enter a valid password");
              return;
            }

            setIsLoading(true);

            await findUser();

            setIsLoading(false);
          }}
          >
            {isLoading ? "Loging...":"Login"}
          </button>
        </div>
        <div style={{
          width:'fit-content',
          margin:'auto'
        }}>
          <label>
            New user ? <Link to='/sign-up' id='sign-up'>Sign up</Link>
          </label>
        </div>
      </div>
    </div>
  )
}

export default App