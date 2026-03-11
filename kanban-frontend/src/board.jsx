import React , {useEffect, useRef , useState} from 'react';
import '../css/board.css';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';

function board() {
  const [warningMessage , setWarningMessage] = useState("");
  const {userId} = useSelector((state)=> state.user);
  const [isCreating , setIsCreating] = useState(false);
  console.log("Redux id:"+userId);
  const inputRef = useRef();
  const navigate = useNavigate();
  const [boards , setBoards] = useState([]);

  async function createBoard(){
    if(!inputRef.current.value.trim()){
      setWarningMessage("Enter a name for your new kanban board");
      return;
    }

    setIsCreating(true);
    setWarningMessage("");

    const res = await fetch("http://localhost:3000/create-board" , {
      method:"POST" , 
      headers:{
        'Content-Type':'application/json'
      },
      body:JSON.stringify({
        userId,
        boardName:inputRef.current.value
      })
    });

    const jsonResponse = await res.json();

    setIsCreating(false);
    navigate(`/board/${jsonResponse.boardId}`);
  }
  useEffect(()=>{
    async function getBoardNames(){
      const res = await fetch("http://localhost:3000/get-board-names" , {
        method:"POST",
        headers:{
          'Content-Type':"application/json"
        },
        body:JSON.stringify({
          userId
        })
      })

      const parsedResponse = await res.json();

      if(parsedResponse.success){
        setBoards(parsedResponse.boards);
        console.log(parsedResponse.boards);
      }
    }

    if(userId){
      getBoardNames();
    }
  } , [userId]);

  function goTo(boardId){
    navigate(`/board/${boardId}`);
  }
  return (
    <div className="board-wrapper">
      
      <div className="board-card">
        <h1>Create your new kanban Board</h1>

        <input
          type="text"
          placeholder="Enter your board name"
          ref={inputRef}
          onChange={
            async (e)=>{
              if(!e.target.value.trim()){
                setWarningMessage("Enter a name for your new kanban board");
              }
            }
          }
        />
        {warningMessage &&
          <div className="board-centering warning">{warningMessage}</div>
        }
        <button onClick={()=>{
          createBoard();
        }}>{isCreating?"Creating...":"Create board"}</button>
        
      </div>
      <div className="your-board-div">
        <div style={{backgroundColor:'black' , color:'white', textAlign:'center',paddingTop:'10px' , paddingBottom:'10px'}}>Your boards</div>
        <div>
          {boards.map((board , index)=>{
            return(
              <div className='board-name-div' key={board._id} onClick={()=>{
                  goTo(board._id);
                }}>
                <span onClick={()=>{
                  goTo(board._id);
                }}>{board.boardName}
                </span>
                <label onClick={()=>{
                  goTo(board._id);
                }}>↗️</label>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default board

