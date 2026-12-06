import { useState } from "react"
import { useAPI } from "../context/APIcontext"

function ChangePassword() {
    const { changePassword } = useAPI()
    const [oldPassword, setOldPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    async function handleSubmit(event) {
        event.preventDefault()
        setIsSaving(true)
        setError("")
        setSuccess("")

        try {
            const response = await changePassword({
                old_password: oldPassword,
                new_password: newPassword,
            })
            setOldPassword("")
            setNewPassword("")
            setSuccess(response.detail)
        } catch (err) {
            const responseData = err.response?.data
            setError(
                responseData?.detail ||
                responseData?.old_password?.[0] ||
                responseData?.new_password?.[0] ||
                err.message ||
                "Unable to change password."
            )
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <main className="min-h-screen bg-zinc-950 px-4 py-10 text-white sm:px-6 lg:px-8">
            <section className="mx-auto max-w-3xl">
                <header className="mb-10">
                    <span className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
                        Account security
                    </span>
                    <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                        Change password<span className="text-emerald-400">.</span>
                    </h1>
                    <p className="mt-3 text-zinc-400">
                        Enter your current password and choose a new one.
                    </p>
                </header>

                {error && (
                    <p
                        className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                {success && (
                    <p
                        className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400"
                        role="status"
                    >
                        {success}
                    </p>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8"
                >
                    <div>
                        <label
                            htmlFor="old-password"
                            className="mb-2 block text-sm text-zinc-300"
                        >
                            Current password
                        </label>
                        <input
                            id="old-password"
                            type="password"
                            autoComplete="current-password"
                            value={oldPassword}
                            onChange={(event) => setOldPassword(event.target.value)}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition-colors focus:border-emerald-500"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="new-password"
                            className="mb-2 block text-sm text-zinc-300"
                        >
                            New password
                        </label>
                        <input
                            id="new-password"
                            type="password"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition-colors focus:border-emerald-500"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-zinc-950 transition-all duration-200 hover:bg-emerald-400 disabled:opacity-50"
                    >
                        {isSaving ? "Updating..." : "Update password"}
                    </button>
                </form>
            </section>
        </main>
    )
}

export default ChangePassword
