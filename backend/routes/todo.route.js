import express from "express";
import createTodo, { deleteTodo, getTodos, updateTodo } from "../controller/todo.controller.js";

const route = express.Router();

route.post("/create", createTodo);
route.get("/fetch",getTodos);
route.put("/update/:id",updateTodo);
route.delete("/delete/:id",deleteTodo)

export default route;
