
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { apiRequest } from "./services/api";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tasks from "./pages/Task"
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    async function initialize() {
      try {
        await apiRequest("auth/csrf/");
        const session = await apiRequest("auth/user/");

        if (isCurrent && session.username) {
          setUser({ username: session.username });
        }
      } catch {
        if (isCurrent) setUser(null);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    initialize();

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={user ? "/tasks" : "/login"} replace />}
        />

        <Route
          path="/login"
          element={
            <Login
              user={user}
              setUser={setUser}
              isLoading={isLoading}
            />
          }
        />

        <Route
          path="/register"
          element={
            <Register
              user={user}
              setUser={setUser}
              isLoading={isLoading}
            />
          }
        />

        <Route
          path="/tasks"
          element={
            <ProtectedRoute user={user} isLoading={isLoading}>
              <Tasks user={user} setUser={setUser} />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
