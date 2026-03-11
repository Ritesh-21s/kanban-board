import React, { useRef , useEffect } from 'react'
import '../css/displayer.css';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import deleteIcon from './assets/delete.svg';

function Displayer() {
    const {boardId} = useParams();
    const [addTask , setAddTask]= useState(false);
    const [columnName , setColumnName] = useState("");
    const taskRef = useRef({});
    const [taskNameWarning , setTaskNameWarning] = useState("");
    const [addingTask , setAddingTask] = useState(false);
    const [boardDetails , setBoardDetails] = useState({
        boardName:"",
        columns:{
            todo:[],
            progress:[],
            done:[]
        },
        createdAt:"",
        userId:"",
        _id:""
    });

    const draggedCard = useRef(null);
    const offsetX = useRef(0);
    const offsetY = useRef(0);
    const rectRef = useRef(null);
    const columnsRef = useRef([]);
    let descElem = null;

    useEffect(()=>{
        async function getBoardDetails(){
            const res = await fetch('http://localhost:3000/get-board-data' , {
                method:"POST",
                headers:{
                    'Content-Type':'application/json'
                },
                body:JSON.stringify({
                    boardId
                })
            });

            const parsedResponse = await res.json();

            setBoardDetails(parsedResponse);
        }

        if(boardId){
            getBoardDetails();
        }
    } , [boardId]);

    useEffect(() => {
        return () => {
            document.removeEventListener("mousemove", dragMove);
            document.removeEventListener("mouseup", stopDrag);
        };
    }, []);


    async function addTaskFunc(){
        
        if(!taskRef.current.taskName.value.trim()){
            setTaskNameWarning("Enter the task name");
            return;
        }

        const res = await fetch("http://localhost:3000/add-task" , {
            method:"POST",
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify({
                boardId:boardId,
                taskName:taskRef.current.taskName.value,
                description:taskRef.current.description.value,
                status:columnName
            })
        })

        const parsedResponse = await res.json();
        
        if(parsedResponse.success){

            const newTask = parsedResponse.task;

            setBoardDetails(prev =>(
                {
                    ...prev,
                    columns:{
                        ...prev.columns,
                        [columnName]:[...prev.columns[columnName] , newTask]
                    }
                }
            ));

            setAddTask(false);
            setTaskNameWarning("");

            alert("Task added successfully");
        }

        setAddTask(false);
        setTaskNameWarning("");
        
    }

    function showDescription(descText, elementData){
        
        if(descElem) descElem.remove();

        if(!descText.trim()){
            descText = "No description found";
        }

        descElem = document.createElement("div");
        descElem.innerHTML = descText;
        descElem.style.position = "fixed";
        descElem.style.left = elementData.left + "px";
        descElem.style.top = elementData.bottom + 10 + "px";
        descElem.style.background = "#fff";
        descElem.style.border = "1px solid #ccc";
        descElem.style.padding = "5px";
        descElem.style.zIndex = 9999;
        descElem.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
        document.body.appendChild(descElem);
    }

    function hideDescription() {
        if(descElem) descElem.remove();
        descElem = null;
    }

    async function deleteTask(taskId, column) {
    
        setBoardDetails(prev => ({
            ...prev,
            columns: {
            ...prev.columns,
            [column]: prev.columns[column].filter(task => task._id !== taskId)
            }
        }));

        
        await fetch("http://localhost:3000/delete-task", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
            boardId,
            taskId,
            column
            })
        });
    }


    async function updateToDb(taskId , currentColumn , previousColumn){
        await fetch("http://localhost:3000/update-task" , {
            method:"POST" , 
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify({
                boardId,
                taskId , 
                currentColumn,
                previousColumn
            })
        })
    }

    const getColumnDetails = () => {
        const tempArray = [];
        document.querySelectorAll(".column").forEach(el => {
            const rect = el.getBoundingClientRect();
            tempArray.push({
            element: el,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            });
        });
        return tempArray;
    };

    const startDrag = (e) => {
        if (e.target.closest(".deleteIcon")) return;

        document.body.style.userSelect = "none";

        columnsRef.current = getColumnDetails();

        draggedCard.current = e.currentTarget;
        const rect = draggedCard.current.getBoundingClientRect();
        
        
        offsetX.current = e.clientX - rect.left;
        offsetY.current = e.clientY - rect.top;

        
        document.body.appendChild(draggedCard.current);

        draggedCard.current.style.position = "fixed"; 
        draggedCard.current.style.left = rect.left + "px";
        draggedCard.current.style.top = rect.top + "px";
        
        draggedCard.current.style.zIndex = "9999";
        //draggedCard.current.style.pointerEvents = "none";
        draggedCard.current.style.margin = "0";
        draggedCard.current.classList.add("indicator");

        document.addEventListener("mousemove", dragMove);
        document.addEventListener("mouseup", stopDrag);
    };

    const dragMove = (e) => {
        if (!draggedCard.current) return;

        
        draggedCard.current.style.left = e.clientX - offsetX.current + "px";
        draggedCard.current.style.top = e.clientY - offsetY.current + "px";

        highlightColumn(e.clientX, e.clientY);
    };


    const stopDrag = async (e) => {
        const x = e.clientX;
        const y = e.clientY;
        let placed = false;

        let taskId = "";
        let currentColumn = "";
        let previousColumn = "";

        for (const column of columnsRef.current) {
            if (x >= column.left && x <= column.right && y >= column.top && y <= column.bottom) {
            let taskContainer = column.element.querySelector(".task-container");

            if(!taskContainer){
                taskContainer = createTaskContainer(column.element);
            }
            taskContainer.appendChild(draggedCard.current);
            
            previousColumn = draggedCard.current.dataset.column;
            draggedCard.current.dataset.column = column.element.dataset.column;
            taskId = draggedCard.current.dataset.taskId;
            currentColumn = column.element.dataset.column;
            
            placed = true;
            break;
            }
        }

        if (!placed) {
            for (const column of columnsRef.current) {
                if (column.element.dataset.column === draggedCard.current.dataset.column) {
                    draggedCard.current.classList.remove("indicator");
                    let taskContainer = column.element.querySelector(".task-container");
                    if(!taskContainer){
                        taskContainer = createTaskContainer(column.element);
                    }
                    taskContainer.appendChild(draggedCard.current);
                    draggedCard.style.position = "relative";
                    draggedCard.style.left = "";
                    draggedCard.style.top = "";
                    draggedCard.style.zIndex = "";
                    draggedCard.style.pointerEvents = "";

                    document.removeEventListener("mousemove", dragMove);
                    document.removeEventListener("mouseup", stopDrag);

                    break;
                }
            }
        } else {
            draggedCard.current.classList.remove("indicator");
            draggedCard.current.style.position = "relative";
            draggedCard.current.style.left = "";
            draggedCard.current.style.top = "";
            draggedCard.current.style.zIndex = "";
            draggedCard.current.style.pointerEvents = "";

            document.removeEventListener("mousemove", dragMove);
            document.removeEventListener("mouseup", stopDrag);
        }    

        columnsRef.current.forEach(col => {
            col.element.style.background = "white";
        });

        document.body.style.userSelect = "";

        if(placed && previousColumn !== currentColumn){
            updateToDb(taskId , currentColumn , previousColumn);
        }
    };

    const createTaskContainer = (columnElement)=>{
        let container = document.createElement("div");
        container.className = "task-container centering";
        columnElement.appendChild(container);

        return container;
    }

    const highlightColumn = (x, y) => {
        for (const column of columnsRef.current) {
            if (x >= column.left && x <= column.right && y >= column.top && y <= column.bottom) {
            column.element.style.background = "lightgreen";
            } else {
            column.element.style.background = "white";
            }
        }
    };



  return (
    <div className="displayer-container">
        <h1 className="board-name">{boardDetails?.boardName?boardDetails?.boardName:"Board Name"}</h1>
        <div className="kanban-board">
            <div className="column" data-column="todo">
                <div className="centering heading extra-styles">Todo</div>
                <button 
                data-column-name="todo"
                disabled={addTask}
                onClick={(e)=> {
                    setAddTask(prev => !prev)
                    setColumnName(e.target.dataset.columnName);
                }}
                className="centering add-task-btn">
                    Add Task +
                </button>

                {boardDetails?.columns?.todo.length > 0
                    &&
                    <div className="task-container centering">
                       {boardDetails?.columns?.todo.map((task , index)=>{
                            return(
                                <div data-task-id={`${task._id}`} className="task-div"
                                style={{ marginBottom: "12px" }}
                                data-column="todo" onMouseDown={startDrag}  key={task._id}
                                onMouseEnter={(e)=>{
                                    showDescription(task.description , e.currentTarget.getBoundingClientRect());
                                }}
                                onMouseLeave={hideDescription}><span className="task-name">{task.taskName}</span><img
                                onClick={(e)=>{
                                    e.stopPropagation();
                                    console.log("from delete");
                                    deleteTask(task._id , "todo");
                                }}
                                className="deleteIcon" src={deleteIcon}></img></div>
                            )
                       })
                       } 
                    </div>
                }
            </div>
            <div className="column" data-column="progress">
                <div className="centering heading extra-styles">Progress</div>
                <button 
                data-column-name="progress"
                className="centering add-task-btn"
                disabled={addTask}
                onClick={(e)=> {
                    setAddTask(prev => !prev)
                    setColumnName(e.target.dataset.columnName);
                }}>
                    Add Task +
                </button>
                {boardDetails?.columns?.progress.length > 0
                    &&
                    <div className="task-container centering">
                       {boardDetails?.columns?.progress.map((task , index)=>{
                            return(
                                <div data-task-id={`${task._id}`} className="task-div"
                                style={{ marginBottom: "12px" }}
                                data-column="progress" onMouseDown={startDrag}  key={task._id}
                                onMouseEnter={(e)=>{
                                    showDescription(task.description , e.currentTarget.getBoundingClientRect());
                                }}
                                onMouseLeave={hideDescription}><span className="task-name">{task.taskName}</span><img
                                onClick={(e)=>{
                                    e.stopPropagation();
                                    console.log("from delete");
                                    deleteTask(task._id , "progress");
                                }}
                                className="deleteIcon" src={deleteIcon}></img></div>
                            )
                       })
                       } 
                    </div>
                }
            </div>
            <div className="column" data-column="done">
                <div className="centering heading extra-styles">Done</div>
                <button 
                data-column-name="done"
                disabled={addTask}
                onClick={(e)=> {
                    setAddTask(prev => !prev)
                    setColumnName(e.target.dataset.columnName);
                }}
                className="centering add-task-btn">
                    Add Task +
                </button>
                {boardDetails?.columns?.done.length > 0
                    &&
                    <div className="task-container centering">
                       {boardDetails?.columns?.done.map((task , index)=>{
                            return(
                                <div data-task-id={`${task._id}`} className="task-div"
                                style={{ marginBottom: "12px" }}
                                data-column="done" onMouseDown={startDrag}  key={task._id}
                                onMouseEnter={(e)=>{
                                    showDescription(task.description , e.currentTarget.getBoundingClientRect());
                                }}
                                onMouseLeave={hideDescription}><span className="task-name">{task.taskName}</span><img 
                                onClick={(e)=>{
                                    e.stopPropagation();
                                    console.log("from delete");
                                    deleteTask(task._id , "done");
                                }}
                                className="deleteIcon" src={deleteIcon}></img></div>
                            )
                       })
                       } 
                    </div>
                }
            </div>
        </div>
        {addTask &&
            <div className="add-task">
                <button onClick={()=>{
                    setTaskNameWarning("");
                    setAddTask(false)
                }} className="cross-button">
                    X
                </button>
                <div 
                className="centering heading extra-styles">Add task</div>
                <label className="heading input-headings">Task name</label>
                <input
                placeholder='Enter the task name'
                ref={el => {taskRef.current.taskName=el}}
                type="text"
                className="input-styles centering"
                onChange={(e)=>{
                    if(e.target.value.trim()){
                        setTaskNameWarning("");
                    }else{
                        setTaskNameWarning("Enter the task name");
                    }
                }}>
                </input>
                {taskNameWarning &&
                    <div className="warning centering"> 
                        {taskNameWarning}
                    </div>
                }
                <label className="heading input-headings">Task description</label>
                <textarea
                placeholder='Enter the description(Optional)'
                ref={el => {taskRef.current.description = el}}
                type="text"
                className="input-styles-for-description centering"></textarea>
                <button
                onClick={async ()=>{
                    setAddingTask(true);
                    await addTaskFunc();
                    setAddingTask(false);
                }}
                disabled={addingTask}
                className="centering add-task-btn">
                    {addingTask?"Updating...":"Add Task"}
                </button>
            </div>
        }
    </div>
  )
}

export default Displayer