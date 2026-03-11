import React from "react";
import ReactDOM from "react-dom/client";
import Login from "./Login.jsx";
import {BrowserRouter , Routes , Route} from "react-router-dom";
import {Provider} from "react-redux";
import { store } from "../store/userStore.js";
import Board from './board.jsx'
import SignUp from "./SignUp.jsx";
import Displayer from "./Displayer.jsx";
import ForgetPassword from "./ForgetPassword.jsx";


ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
          <Route path="/" element={<Login></Login>}></Route>
          <Route path="/create-board" element={<Board/>}></Route>
          <Route path="/sign-up" element={<SignUp/>}></Route>
          <Route path="/board/:boardId" element={<Displayer/>}></Route>
          <Route path="/change-password/:emailAddress" element={<ForgetPassword/>}></Route>
      </Routes>
    </BrowserRouter>
  </Provider>
);
