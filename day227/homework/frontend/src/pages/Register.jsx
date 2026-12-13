
import { useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { useAPI } from "../context/APIcontext"

function Register() {
    const { user, register, isLoading } = useAPI()

    const [form, setForm] = useState({
        username: "",
        password: "",
        password2: ""
    })

    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <p className="text-zinc-400 animate-pulse">Loading...</p>
            </div>
        )
    }

    if (user) return <Navigate to="/tasks" replace />

    async function handleSubmit(event) {
        event.preventDefault()
        setIsSaving(true)
        setError("")

        try {
            await register(form)
        } catch (err) {
            setError(
                err.response?.data?.username?.[0] ||
                err.response?.data?.password?.[0] ||
                err.response?.data?.detail ||
                err.message
            )
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4 py-12">

            <section className="w-full max-w-md">

                <header className="text-center mb-10">
                    <span className="text-xs font-semibold tracking-[0.25em] text-emerald-400 uppercase">
                        Start your journey
                    </span>

                    <h1 className="text-4xl font-bold tracking-tight mt-4">
                        Create account<span className="text-emerald-400">.</span>
                    </h1>

                    <p className="text-zinc-400 mt-3 text-sm">
                        Sign up to start organizing your tasks.
                    </p>
                </header>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-7 sm:p-8 shadow-2xl">

                    {error && (
                        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    <form className="space-y-5" onSubmit={handleSubmit}>

                        <div>
                            <label
                                htmlFor="username"
                                className="block text-sm font-medium text-zinc-300 mb-2"
                            >
                                Username
                            </label>

                            <input
                                id="username"
                                type="text"
                                autoComplete="username"
                                placeholder="Choose a username"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-zinc-300 mb-2"
                            >
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Create a password"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password2"
                                className="block text-sm font-medium text-zinc-300 mb-2"
                            >
                                Confirm password
                            </label>

                            <input
                                id="password2"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Enter your password again"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                value={form.password2}
                                onChange={(e) => setForm({ ...form, password2: e.target.value })}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-3 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSaving ? "Creating account..." : "Create account"}
                        </button>

                    </form>

                    <div className="relative my-7">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-zinc-800"></div>
                        </div>

                        <div className="relative flex justify-center">
                            <span className="bg-zinc-900 px-3 text-xs text-zinc-500">
                                ALREADY REGISTERED?
                            </span>
                        </div>
                    </div>

                    <p className="text-center text-sm text-zinc-400">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors"
                        >
                            Log in
                        </Link>
                    </p>

                </div>

                <p className="text-center text-xs text-zinc-600 mt-8">
                    Start small. Stay consistent. Make progress.
                </p>

            </section>
        </main>
    )
}

export default Register
