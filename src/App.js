import React, { useState, useEffect } from "react";

function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // Load tasks from backend on page load
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:8080/tasks");
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    }
  };

  // Add Task
  const handleAddTask = async () => {
    if (editingId !== null) {
      alert("Finish editing first!");
      return;
    }
    if (!task.trim()) {
      alert("Enter a task");
      return;
    }

    try {
      await fetch("http://localhost:8080/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: task }),
      });
      setTask("");
      fetchTasks();
    } catch (err) {
      console.error("Add task failed", err);
    }
  };

  // Toggle Complete (red circle click)
  const handleComplete = async (id) => {
    try {
      await fetch(`http://localhost:8080/tasks/${id}/toggle`, {
        method: "PUT",
      });
      fetchTasks();
    } catch (err) {
      console.error("Toggle failed", err);
    }
  };

  // Delete Task
  const handleDelete = async (id) => {
    if (editingId !== null) return;
    try {
      await fetch(`http://localhost:8080/tasks/${id}`, {
        method: "DELETE",
      });
      fetchTasks();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  // Clear All
  const handleClearAll = async () => {
    if (editingId !== null) {
      alert("Finish editing first!");
      return;
    }
    try {
      await fetch("http://localhost:8080/tasks", { method: "DELETE" });
      fetchTasks();
    } catch (err) {
      console.error("Clear all failed", err);
    }
  };

  // Start Editing
  const handleEdit = (t) => {
    if (editingId !== null && editingId !== t.id) {
      alert("Finish saving current edit!");
      return;
    }
    setEditingId(t.id);
    setEditingText(t.name);
  };

  // Save Edited Task
  const handleSave = async (id) => {
    try {
      await fetch(`http://localhost:8080/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingText }),
      });
      setEditingId(null);
      setEditingText("");
      fetchTasks();
    } catch (err) {
      console.error("Save failed", err);
    }
  };

  // ---- Animations + styles ----
  const fadeIn = { animation: "fadeIn 0.6s ease" };
  const slideIn = { animation: "slideIn 0.4s ease" };

  const styles = {
    container: {
      minHeight: "100vh",
      background: "linear-gradient(to bottom, #cfe9ff, #d4edff)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      ...fadeIn,
    },
    card: {
      width: "650px",
      background: "white",
      padding: "40px",
      borderRadius: "35px",
      boxShadow: "0 5px 25px rgba(0,0,0,0.15)",
      textAlign: "center",
      ...fadeIn,
    },
    title: {
      fontSize: "45px",
      fontWeight: "800",
      marginBottom: "25px",
      color: "#0056d6",
      fontFamily: "Georgia",
      letterSpacing: "1px",
      animation: "pop 0.5s ease",
    },
    input: {
      width: "90%",
      padding: "15px",
      borderRadius: "12px",
      border: "2px solid #b5d8ff",
      marginBottom: "20px",
      fontSize: "17px",
      transition: "0.3s",
    },
    addBtn: {
      background: "#007bff",
      color: "white",
      padding: "10px 25px",
      border: "none",
      borderRadius: "10px",
      marginRight: "10px",
      fontSize: "15px",
      transition: "0.2s",
      cursor: "pointer",
    },
    clearBtn: {
      background: "gray",
      color: "white",
      padding: "10px 25px",
      border: "none",
      borderRadius: "10px",
      fontSize: "15px",
      transition: "0.2s",
      cursor: "pointer",
    },
    taskBox: {
      background: "#fff8e1",
      padding: "18px",
      margin: "15px 0",
      borderRadius: "12px",
      border: "2px solid #ffd27f",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      ...slideIn,
    },
    saveBtn: {
      background: "#28a745",
      color: "white",
      padding: "8px 18px",
      border: "none",
      borderRadius: "6px",
      fontSize: "14px",
      marginRight: "8px",
      cursor: "pointer",
      transition: "0.2s",
    },
    deleteBtn: {
      background: "#ff4747",
      color: "white",
      padding: "8px 13px",
      border: "none",
      borderRadius: "6px",
      fontSize: "16px",
      cursor: "pointer",
      transition: "0.2s",
    },
  };

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pop {
          0% { transform: scale(0.7); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        button:hover {
          transform: scale(1.07);
        }
      `}</style>

      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.title}>Todo App</h1>

          <input
            style={styles.input}
            type="text"
            placeholder="Enter a task"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            disabled={editingId !== null}
          />

          <div>
            <button onClick={handleAddTask} style={styles.addBtn}>
              Add Task
            </button>
            <button onClick={handleClearAll} style={styles.clearBtn}>
              Clear All
            </button>
          </div>

          <p style={{ marginTop: "15px", fontWeight: "bold" }}>
            {pendingCount} Pending | {completedCount} Completed
          </p>

          {tasks.map((t) => (
            <div key={t.id} style={styles.taskBox}>
              {editingId === t.id ? (
                <>
                  <input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    style={{ flex: 1, marginRight: "10px", padding: "10px" }}
                  />
                  <button
                    onClick={() => handleSave(t.id)}
                    style={styles.saveBtn}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    style={styles.deleteBtn}
                  >
                    🗑️
                  </button>
                </>
              ) : (
                <>
                  <span
                    onClick={() => handleComplete(t.id)}
                    style={{
                      flex: 1,
                      textDecoration: t.completed ? "line-through" : "none",
                      cursor: "pointer",
                    }}
                  >
                    {t.completed ? "✔️" : "⭕"} {t.name}
                  </span>

                  <button
                    onClick={() => handleEdit(t)}
                    style={{ ...styles.saveBtn, background: "#f0ad4e" }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(t.id)}
                    style={{ ...styles.deleteBtn, marginLeft: "5px" }}
                  >
                    🗑️
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default App;
