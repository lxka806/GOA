import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { useAPI } from "../context/APIcontext"

function AuthenticatedLayout() {
    const { logout, user } = useAPI()
    const navigate = useNavigate()
    const [error, setError] = useState("")

    async function handleLogout() {
        setError("")

        try {
            await logout()
            navigate("/login", { replace: true })
        } catch (err) {
            setError(err.message || "Unable to log out.")
        }
    }

    const linkClass = ({ isActive }) =>
        `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            isActive
                ? "bg-emerald-500/10 text-emerald-400"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
        }`

    return (
        <>
            <header className="border-b border-zinc-800 bg-zinc-950 text-white">
                <nav
                    className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8"
                    aria-label="Main navigation"
                >
                    <span className="font-semibold tracking-tight">
                        Your day, in focus
                    </span>

                    <div className="flex items-center gap-2">
                        <NavLink to="/tasks" className={linkClass}>
                            Tasks
                        </NavLink>
                        <NavLink to="/profile" className={linkClass}>
                            Profile
                        </NavLink>
                        <NavLink to="/change-password" className={linkClass}>
                            Change password
                        </NavLink>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                        >
                            Log out
                        </button>
                    </div>
                </nav>
                {error && (
                    <p
                        className="mx-auto max-w-3xl px-4 pb-3 text-sm text-red-400 sm:px-6 lg:px-8"
                        role="alert"
                    >
                        {error}
                    </p>
                )}
                <span className="sr-only">Signed in as {user.username}</span>
            </header>
            <Outlet />
        </>
    )
}

export default AuthenticatedLayout
