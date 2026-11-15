
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Tasks({ user, setUser }) {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let isCurrent = true;

    async function loadTasks() {
      try {
        const data = await apiRequest("tasks/");
        if (isCurrent) setTasks(data);
      } catch (err) {
        if (isCurrent) setError(err.message);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadTasks();

    return () => {
      isCurrent = false;
    };
  }, []);

  async function handleLogout() {
    try {
      await apiRequest("auth/logout/", { method: "POST" });
      setUser(null);
      setTasks([]);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddTask(event) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    setIsSaving(true);
    setError("");

    try {
      const task = await apiRequest("tasks/", {
        method: "POST",
        body: { title },
      });

      setTasks((current) => [...current, task]);
      setNewTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  function startEditing(task) {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
  }

  async function handleEditTask(event, taskId) {
    event.preventDefault();
    const title = editTitle.trim();
    if (!title) return;

    setIsSaving(true);
    setError("");

    try {
      const updatedTask = await apiRequest(`tasks/${taskId}/`, {
        method: "PATCH",
        body: { title },
      });

      setTasks((current) =>
        current.map((task) => task.id === taskId ? updatedTask : task)
      );

      setEditingTaskId(null);
      setEditTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTask(taskId) {
    setDeletingTaskId(taskId);
    setError("");

    try {
      await apiRequest(`tasks/${taskId}/`, { method: "DELETE" });

      setTasks((current) =>
        current.filter((task) => task.id !== taskId)
      );

      if (editingTaskId === taskId) setEditingTaskId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingTaskId(null);
    }
  }

  return (
    <main className="app-shell">
      <section className="todo-panel">
        <header className="page-header">
          <span className="eyebrow">YOUR DAY, IN FOCUS</span>
          <h1>To-do list</h1>
          <p>A little progress adds up. What would you like to get done?</p>
        </header>

        <div className="user-bar">
          <span>
            Signed in as <strong>{user.username}</strong>
          </span>
          <button type="button" onClick={handleLogout}>Log out</button>
        </div>

        {error && <p className="error-message">{error}</p>}

        <form className="add-form" onSubmit={handleAddTask}>
          <label className="visually-hidden" htmlFor="new-task">
            New task
          </label>
          <input
            id="new-task"
            type="text"
            maxLength={50}
            placeholder="Add a task..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            disabled={isSaving}
          />
          <button type="submit" disabled={isSaving || !newTitle.trim()}>
            {isSaving ? "Saving..." : "Add task"}
          </button>
        </form>

        <div className="task-list" aria-live="polite">
          {isLoading ? (
            <p className="list-message">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✦</span>
              <h2>No tasks yet</h2>
              <p>Add your first task above and get started.</p>
            </div>
          ) : (
            tasks.map((task) => (
              <article className="task-card" key={task.id}>
                {editingTaskId === task.id ? (
                  <form
                    className="edit-form"
                    onSubmit={(event) => handleEditTask(event, task.id)}
                  >
                    <label
                      className="visually-hidden"
                      htmlFor={`edit-task-${task.id}`}
                    >
                      Edit task
                    </label>

                    <input
                      id={`edit-task-${task.id}`}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      disabled={isSaving}
                      autoFocus
                    />

                    <div className="task-actions">
                      <button type="submit" disabled={isSaving || !editTitle.trim()}>
                        Save
                      </button>

                      <button
                        className="button-secondary"
                        type="button"
                        onClick={() => setEditingTaskId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="task-copy">
                      <h2>{task.title}</h2>
                      <span className={`task-status${task.completed ? " is-complete" : ""}`}>
                        <span className="status-dot" />
                        {task.completed ? "Completed" : "In progress"}
                      </span>
                    </div>

                    <div className="task-actions">
                      <button
                        className="edit-button"
                        type="button"
                        onClick={() => startEditing(task)}
                        disabled={deletingTaskId !== null}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        disabled={deletingTaskId !== null}
                      >
                        {deletingTaskId === task.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))
          )}
        </div>

        {tasks.length > 0 && (
          <footer className="list-footer">
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"} on your list
          </footer>
        )}
      </section>
    </main>
  );
}

export default Tasks;
