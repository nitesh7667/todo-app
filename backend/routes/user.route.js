import express from "express";
import {
  login,
  logOut,
  register,
  checkUser,
} from "../controller/user.controller.js";
import { authenticate } from "../middleware/authorize.js";

const userRoute = express.Router();

userRoute.post("/signUP", register);
userRoute.post("/login", login);
userRoute.get("/logOut", logOut);
userRoute.get("/check", authenticate, checkUser);

export default userRoute;
