import Todo from "../model/todo.db.js";
import mongoose from "mongoose";

export const createTodo = async (req, res) => {
  try {
    const { text } = req.body;

    const newTodo = await Todo.create({
      text,
    });

    res.status(201).json({
      message: "Todo created successfully",
      newTodo,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: "Todo not saved",
      error: error.message,
    });
  }
};

export const getTodos = async (req, res) => {
  try {
    const todo = await Todo.find();
    res.status(201).json({ message: "todo fetch success", todo });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      message: "Todo fetching",
      error: error.message,
    });
  }
};

export const updateTodo = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedTodo = await Todo.findByIdAndUpdate(
      id,
      {
        $set: {
          completed: req.body.completed, // ✅ frontend se true/false
        },
      },
      { new: true } // ✅ updated doc return
    );

    if (!updatedTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found",
      });
    }

    // ✅ VERY IMPORTANT: updated todo return karo
    res.status(200).json({
      success: true,
      todo: updatedTodo,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error while updating todo",
    });
  }
};

export const deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Proper ObjectId validation
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid todo id",
      });
    }

    const deletedTodo = await Todo.findByIdAndDelete(id);

    if (!deletedTodo) {
      return res.status(404).json({
        success: false,
        message: "Todo not found",
      });
    }

    // ✅ SUCCESS RESPONSE
    return res.status(200).json({
      success: true,
      message: "Todo deleted successfully",
      id: deletedTodo._id,
    });
  } catch (error) {
    console.error("Delete Error:", error);
    return res.status(500).json({
      success: false,
      message: "Delete failed",
      error: error.message,
    });
  }
};

export default createTodo;
