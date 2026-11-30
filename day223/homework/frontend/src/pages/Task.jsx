
import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { useAPI } from "../context/APIContext"

function Tasks() {
    const {
        user,
        tasks,
        getTasks,
        createTask,
        updateTask,
        deleteTask,
        isLoading
    } = useAPI()

    const [title, setTitle] = useState("")
    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [editingTitle, setEditingTitle] = useState("")

    useEffect(() => {
        if (user) {
            getTasks().catch((err) => setError(err.message))
        }
    }, [user])

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <p className="text-zinc-400 text-lg animate-pulse">Loading tasks...</p>
            </div>
        )
    }

    if (!user) return <Navigate to="/login" replace />

    async function handleCreate(event) {
        event.preventDefault()
        setIsSaving(true)
        setError("")

        try {
            await createTask({ title })
            setTitle("")
        } catch (err) {
            setError(err.message)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleToggle(task) {
        try {
            await updateTask(task.id, {
                completed: !task.completed
            })
        } catch (err) {
            setError(err.message)
        }
    }

    function handleEdit(task) {
        setEditingId(task.id)
        setEditingTitle(task.title)
        setError("")
    }

    async function handleSave(id) {
        if (!editingTitle.trim()) {
            setError("Task title cannot be empty.")
            return
        }

        try {
            await updateTask(id, {
                title: editingTitle.trim()
            })

            setEditingId(null)
            setEditingTitle("")
            setError("")
        } catch (err) {
            setError(err.message)
        }
    }

    function handleCancelEdit() {
        setEditingId(null)
        setEditingTitle("")
    }

    async function handleDelete(id) {
        try {
            await deleteTask(id)
        } catch (err) {
            setError(err.message)
        }
    }

    const completedTasks = tasks.filter((task) => task.completed).length

    return (
        <main className="min-h-screen bg-zinc-950 text-white px-4 py-10 sm:px-6 lg:px-8">
            <section className="max-w-3xl mx-auto">

                <header className="mb-10">
                    <span className="text-xs font-semibold tracking-[0.25em] text-emerald-400 uppercase">
                        Your day, in focus
                    </span>

                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mt-4">
                        <div>
                            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
                                My Tasks<span className="text-emerald-400">.</span>
                            </h1>

                            <p className="text-zinc-400 mt-3">
                                Welcome back, <span className="text-white font-medium">{user.username}</span>.
                                What are we accomplishing today?
                            </p>
                        </div>

                    </div>
                </header>

                {error && (
                    <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                <form
                    className="flex flex-col sm:flex-row gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-2xl mb-8"
                    onSubmit={handleCreate}
                >
                    <input
                        className="flex-1 min-w-0 bg-transparent px-4 py-3 text-white placeholder:text-zinc-500 outline-none"
                        placeholder="What needs to be done?"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <button
                        className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-semibold px-6 py-3 rounded-xl transition-all duration-200"
                        type="submit"
                        disabled={isSaving}
                    >
                        {isSaving ? "Adding..." : "+ Add task"}
                    </button>
                </form>

                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Your tasks</h2>
                    <span className="text-sm text-zinc-500">
                        {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
                    </span>
                </div>

                <div className="space-y-3">
                    {tasks.length === 0 ? (
                        <div className="border border-dashed border-zinc-800 rounded-2xl py-16 px-6 text-center">
                            <div className="w-14 h-14 rounded-2xl bg-zinc-900 flex items-center justify-center mx-auto mb-4 text-2xl">
                                +
                            </div>
                            <h3 className="text-lg font-semibold mb-2">
                                Nothing on your list yet
                            </h3>
                            <p className="text-zinc-500 text-sm">
                                Add your first task and start making progress.
                            </p>
                        </div>
                    ) : (
                        tasks.map((task) => (
                            <div
                                className={`group flex flex-col sm:flex-row sm:items-center gap-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 transition-all duration-200 ${
                                    task.completed ? "opacity-60" : ""
                                }`}
                                key={task.id}
                            >
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    {editingId === task.id ? (
                                        <input
                                            type="text"
                                            value={editingTitle}
                                            onChange={(e) => setEditingTitle(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") handleSave(task.id)
                                                if (e.key === "Escape") handleCancelEdit()
                                            }}
                                            autoFocus
                                            className="flex-1 min-w-0 bg-zinc-950 border border-emerald-500/50 rounded-lg px-3 py-2 text-white outline-none focus:border-emerald-400"
                                        />
                                    ) : (
                                        <span className={`text-sm sm:text-base break-words ${
                                            task.completed
                                                ? "line-through text-zinc-500"
                                                : "text-zinc-200"
                                        }`}>
                                            {task.title}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-auto">
                                    {editingId === task.id ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleSave(task.id)}
                                                className="text-emerald-400 hover:bg-emerald-500/10 rounded-lg px-3 py-2 text-sm transition-all"
                                            >
                                                Save
                                            </button>

                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                className="text-zinc-400 hover:bg-zinc-800 rounded-lg px-3 py-2 text-sm transition-all"
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(task)}
                                                className="text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg px-3 py-2 text-sm transition-all"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(task.id)}
                                                className="text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg px-3 py-2 text-sm transition-all"
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {tasks.length > 0 && (
                    <p className="text-center text-zinc-600 text-xs mt-8">
                        Keep going. Every completed task is progress.
                    </p>
                )}
            </section>
        </main>
    )
}

export default Tasks
