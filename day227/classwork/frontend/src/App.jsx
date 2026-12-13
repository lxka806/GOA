
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAPI } from "./context/APIcontext"

import Login from "./pages/Login"
import Register from "./pages/Register"
import Tasks from "./pages/Task"
import Profile from "./pages/Profile"
import ChangePassword from "./pages/ChangePassword"
import ProtectedRoute from "./components/ProtectedRoute"
import AuthenticatedLayout from "./components/AuthenticatedLayout"
import ForgotPasswordPage from "./pages/ForgotenPassword"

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
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route element={<ProtectedRoute user={user} />}>
                <Route element={<AuthenticatedLayout />}>
                    <Route path="/tasks" element={<Tasks />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/change-password" element={<ChangePassword />} />
                </Route>
            </Route>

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
