import {createSlice} from "@reduxjs/toolkit"

const initialState = {
    userId:localStorage.getItem("userId")||""
}

const userSlice = createSlice({
    name:"user",
    initialState,
    reducers:{
        setUserId:(state , action)=>{
            state.userId = action.payload.userId
        },
        clearUserId:(state , action)=>{
            state.userId = ""
        }
    }
})

export const {setUserId , clearUserId} = userSlice.actions;


export default userSlice.reducer;