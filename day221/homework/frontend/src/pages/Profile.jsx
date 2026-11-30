
import { useState } from "react"
import { useAPI } from "../context/APIContext"
import { useNavigate, Navigate } from "react-router-dom"

function Profile() {
    const { user, logout, tasks, updateProfile } = useAPI()
    const navigate = useNavigate()

    const [isEditing, setIsEditing] = useState(false)
    const [username, setUsername] = useState(user?.username || "")
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const handleLogout = async () => {
        try {
            await logout()
            navigate("/login")
        } catch (err) {
            console.error("LOGOUT ERROR:", err)
            setError(err.message || "Unable to log out.")
        }
    }

    const handleEdit = () => {
        setUsername(user.username)
        setIsEditing(true)
        setError("")
        setSuccess("")
    }

    const handleCancel = () => {
        setUsername(user.username)
        setIsEditing(false)
        setError("")
    }

    const handleSave = async (event) => {
        event.preventDefault()

        if (!username.trim()) {
            setError("Username cannot be empty.")
            return
        }

        setIsSaving(true)
        setError("")
        setSuccess("")

        try {
            await updateProfile({
                username: username.trim()
            })

            setIsEditing(false)
            setSuccess("Profile updated successfully!")
        } catch (err) {
            console.error("PROFILE UPDATE ERROR:", err)

            setError(
                err.response?.data?.detail ||
                err.message ||
                "Something went wrong."
            )
        } finally {
            setIsSaving(false)
        }
    }

    if (!user) return <Navigate to="/login" replace />

    const completedTasks = tasks.filter((task) => task.completed).length

    return (
        <main className="min-h-screen bg-zinc-950 text-white px-4 py-10 sm:px-6 lg:px-8">
            <section className="max-w-3xl mx-auto">

                <header className="mb-10">
                    <span className="text-xs font-semibold tracking-[0.25em] text-emerald-400 uppercase">
                        Your personal space
                    </span>

                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mt-4">
                        My Profile<span className="text-emerald-400">.</span>
                    </h1>

                    <p className="text-zinc-400 mt-3">
                        Manage your account and track your progress.
                    </p>
                </header>

                {error && (
                    <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                        {success}
                    </div>
                )}

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 mb-8">

                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center text-zinc-950 text-2xl font-bold">
                            {user.username.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold">
                                {user.username}
                            </h2>

                            <p className="text-zinc-500 text-sm mt-1">
                                Personal Account
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-zinc-800 mt-8 pt-6">
                        <div className="flex items-center justify-between gap-4 mb-5">
                            <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                                Account Information
                            </span>

                            {!isEditing && (
                                <button
                                    onClick={handleEdit}
                                    className="text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors"
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {isEditing ? (
                            <form onSubmit={handleSave}>
                                <label className="block text-sm text-zinc-400 mb-2">
                                    Username
                                </label>

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-emerald-500 rounded-xl px-4 py-3 text-white outline-none transition-colors"
                                    placeholder="Enter your username"
                                    required
                                />

                                <div className="flex flex-wrap gap-3 mt-5">
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold px-5 py-2.5 rounded-xl transition-all duration-200"
                                    >
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium px-5 py-2.5 rounded-xl transition-all duration-200"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="flex justify-between items-center">
                                <span className="text-zinc-400 text-sm">
                                    Username
                                </span>

                                <span className="text-white font-medium text-sm">
                                    {user.username}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                        <span className="text-sm text-zinc-500">
                            Total Tasks
                        </span>

                        <h3 className="text-4xl font-bold mt-3">
                            {tasks.length}
                        </h3>

                        <p className="text-zinc-500 text-xs mt-2">
                            Tasks created
                        </p>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                        <span className="text-sm text-zinc-500">
                            Completed Tasks
                        </span>

                        <h3 className="text-4xl font-bold text-emerald-400 mt-3">
                            {completedTasks}
                        </h3>

                        <p className="text-zinc-500 text-xs mt-2">
                            Tasks completed
                        </p>
                    </div>

                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div>
                        <h3 className="font-semibold text-white">
                            Sign out
                        </h3>

                        <p className="text-sm text-zinc-500 mt-1">
                            Log out of your current account.
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-semibold px-6 py-3 rounded-xl transition-all duration-200"
                    >
                        Log out
                    </button>
                </div>

            </section>
        </main>
    )
}

export default Profile
