
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Login({ user, setUser, isLoading }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (isLoading) return <p>Loading...</p>;
  if (user) return <Navigate to="/tasks" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      const session = await apiRequest("auth/login/", {
        method: "POST",
        body: form,
      });

      setUser({ username: session.username });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="todo-panel">
        <header className="page-header">
          <span className="eyebrow">YOUR DAY, IN FOCUS</span>
          <h1>Welcome back</h1>
          <p>Log in to continue managing your tasks.</p>
        </header>

        {error && <p className="error-message">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <button type="submit" disabled={isSaving}>
            {isSaving ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
