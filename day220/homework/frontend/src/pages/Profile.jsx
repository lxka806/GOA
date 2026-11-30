
import { useAPI } from "../context/APIContext"
import { useNavigate } from "react-router-dom"

function Profile() {
    const { user, logout, tasks } = useAPI()
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            const response = await logout()

            console.log(response)

            navigate("/login")
        } catch (error) {
            console.error(error.message)
        }
    }
    console.log(tasks.length)

    return (
        <main className="app-shell">
            <section className="todo-panel">
                <header className="page-header">
                    <span className="eyebrow">YOUR ACCOUNT</span>
                    <h1>Profile</h1>
                    <p>Manage your account information.</p>
                </header>

                <div className="profile-info">
                    <h2>{user?.username}</h2>
                    <p>Username: {user?.username}</p>
                    <p>Total Tasks: {user.tasks}</p>
                </div>

                <button onClick={handleLogout}>
                    Log out
                </button>
            </section>
        </main>
    )
}

export default Profile
