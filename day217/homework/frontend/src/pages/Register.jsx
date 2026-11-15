
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Register({ user, setUser, isLoading }) {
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
      const session = await apiRequest("auth/register/", {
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
          <span className="eyebrow">START YOUR JOURNEY</span>
          <h1>Create account</h1>
          <p>Create an account to start organizing your day.</p>
        </header>

        {error && <p className="error-message">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            maxLength={150}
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
            {isSaving ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
