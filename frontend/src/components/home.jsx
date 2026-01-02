import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Home() {
  const [todo, setTodo] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");

  // ================= FETCH USER & TODOS =================
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get("http://localhost:5000/auth/check", {
          withCredentials: true,
        });
        if (response.data.success && response.data.user) {
          setUsername(response.data.user.username);
        }
      } catch (err) {
        console.error("Failed to fetch user", err);
      }
    };

    fetchUser();
    fetchTodo();
  }, []);

  // ================= LOGOUT =================
  const handleLogout = async () => {
    try {
      await axios.get("http://localhost:5000/auth/logOut", {
        withCredentials: true,
      });
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // ================= FETCH TODOS =================
  const fetchTodo = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/todo/fetch", {
        withCredentials: true,
      });

      setTodo(response.data.todo || []);
    } catch (err) {
      setError("Failed to fetch todos");
    } finally {
      setLoading(false);
    }
  };

  // ================= CREATE TODO =================
  const todoCreate = async () => {
    if (!newTodo.trim()) return;

    try {
      const response = await axios.post(
        "http://localhost:5000/todo/create",
        {
          text: newTodo,
          completed: false,
        },
        { withCredentials: true }
      );

      setTodo((prev) => [...prev, response.data.newTodo]);
      setNewTodo("");
      fetchTodo();
    } catch (err) {
      setError("Failed to create todo");
    }
  };

  // ================= TOGGLE STATUS =================
  const todoStatus = async (id) => {
    const currentTodo = todo.find((t) => t._id === id);
    if (!currentTodo) return;

    try {
      const response = await axios.put(
        `http://localhost:5000/todo/update/${id}`,
        { completed: !currentTodo.completed },
        { withCredentials: true }
      );

      setTodo((prev) =>
        prev.map((t) => (t._id === id ? response.data.todo : t))
      );
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError("Failed to update todo");
    }
  };

  // ================= DELETE TODO =================
  const todoDelete = async (id) => {
    try {
      const res = await axios.delete(
        `http://localhost:5000/todo/delete/${id}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        setTodo((prev) => prev.filter((t) => t._id !== id));
      }
    } catch (err) {
      console.log("Delete error:", err.response?.data || err.message);
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-black px-4">
        <div className="w-full max-w-md bg-gray-300/20 backdrop-blur-md rounded-xl shadow-lg p-6 space-y-6">
          <div className="text-center space-y-2">
            {username && (
              <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
                Welcome, {username}
              </h2>
            )}
            <h1 className="text-2xl font-bold text-white">ADD YOUR TASK</h1>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter your todo"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={(e)=>e.key==="Enter" && todoCreate()}
              className="flex-1 bg-transparent border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
            />
            <button
              type="button"
              onClick={todoCreate}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition cursor-pointer"
            >
              Add
            </button>
          </div>

          <ul className="space-y-3">
            {todo.map((item) => (
              <li
                key={item._id}
                className="flex items-center justify-between bg-white/70 p-3 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => todoStatus(item._id)}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span
                    className={`${
                      item.completed ? "line-through text-black" : "text-black"
                    }`}
                  >
                    {item.text}
                  </span>
                </div>

                <button
                  onClick={() => todoDelete(item._id)}
                  className="text-red-600 hover:text-red-700 text-sm cursor-pointer"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>

          <div className="pt-2 space-y-3 text-center">
            <p className="text-sm text-gray-300">
              Remaining Todos: {todo.filter((t) => !t.completed).length}
            </p>

            <button
              onClick={handleLogout}
              className="w-24 bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition cursor-pointer"
            >
              Logout
            </button>
          </div>

          {error && <p className="text-center text-red-500 text-sm">{error}</p>}
        </div>
      </div>
    </>
  );
}

export default Home;
