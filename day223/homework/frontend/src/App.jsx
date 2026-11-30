
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAPI } from "./context/APIContext"

import Login from "./pages/Login"
import Register from "./pages/Register"
import Tasks from "./pages/Task"
import Profile from "./pages/Profile"
import ProtectedRoute from "./components/ProtectedRoute"

function AppRoutes() {
    const { user, isLoading } = useAPI()

    if (isLoading) return <p>Loading...</p>

    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to={user ? "/tasks" : "/login"} replace />}
            />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route
                path="/tasks"
                element={
                    <ProtectedRoute user={user}>
                        <Tasks />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/profile"
                element={
                    <ProtectedRoute user={user}>
                        <Profile />
                    </ProtectedRoute>
                }
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    )
}

function App() {
    return (
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    )
}

export default App
