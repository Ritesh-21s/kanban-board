document.querySelectorAll(".card").forEach((element)=>{
    element.addEventListener("mousedown" , startDrag);
});
let draggedCard = null;
let offsetX = 0;
let offsetY = 0;
let rect = null;

let columns = null;

function getColumnDetails(){
    tempArray = [];
    document.querySelectorAll(".column").forEach((element)=>{
        const rect = element.getBoundingClientRect();
        tempArray.push(
            {
                element:element,
                left:rect.left,
                right:rect.right,
                top:rect.top,
                bottom:rect.bottom,
            }
        )
    });
    return tempArray;
}

function startDrag(e) {
    columns = getColumnDetails();
    console.log(columns);
    draggedCard = e.target;

    rect = draggedCard.getBoundingClientRect();

    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    document.body.appendChild(draggedCard);

    draggedCard.style.position = "fixed";
    draggedCard.classList.add("indicator");

    draggedCard.style.left = rect.left + "px";
    draggedCard.style.top = rect.top + "px";
    draggedCard.style.zIndex = "999999";
    draggedCard.style.pointerEvents = "none";

    document.addEventListener("mousemove", dragMove);
    document.addEventListener("mouseup", stopDrag);
}

function dragMove(e) {
  draggedCard.style.left = e.clientX - offsetX + "px";
  draggedCard.style.top = e.clientY - offsetY + "px";

  highlightColumn(e.clientX , e.clientY);
}


function stopDrag(e) {

    const x = e.clientX;
    const y = e.clientY;
    let isPlaced = false;

    for(const column of columns){
        if(x >= column.left && x <= column.right && y >= column.top && y <= column.bottom){
            draggedCard.classList.remove("indicator")
            draggedCard.dataset.column = column.element.dataset?.column;
            column.element.appendChild(draggedCard);
            column.element.style.background ="#e0e0e0";
            isPlaced = true;
            break;
        }
    }

    if(!isPlaced){
        for(const column of columns){
            if(column.element.dataset.column === draggedCard.dataset.column){
                draggedCard.classList.remove("indicator")
                column.element.appendChild(draggedCard);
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
    }else{
        draggedCard.style.position = "relative";
        draggedCard.style.left = "";
        draggedCard.style.top = "";
        draggedCard.style.zIndex = "";
        draggedCard.style.pointerEvents = "";

        document.removeEventListener("mousemove", dragMove);
        document.removeEventListener("mouseup", stopDrag);
    }

    
}

function highlightColumn(x,y){
    for(const column of columns){
        if(x >= column.left && x <= column.right && y >= column.top && y <= column.bottom){
            column.element.style.background="lightgreen";
            //console.log("success");
        }else{
            column.element.style.background = "#e0e0e0";
        }
    }
}

window.addEventListener("resize", ()=>{
    columns = getColumnDetails();
});
window.addEventListener("scroll", ()=>{
    columns = getColumnDetails();
});
