
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react"

import API from "../services/api"

const APIContext = createContext()

export function APIProvider({ children }) {
    const [user, setUser] = useState(null)
    const [tasks, setTasks] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    // INITIALIZE USER
    useEffect(() => {
        let isCurrent = true

        async function initialize() {
            try {
                await API.get("auth/csrf/")

                const response = await API.get("auth/user/")

                if (isCurrent && response.data.username) {
                    setUser({
                        username: response.data.username,
                        photo: response.data.photo
                    })
                }
            } catch {
                if (isCurrent) {
                    setUser(null)
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false)
                }
            }
        }

        initialize()

        return () => {
            isCurrent = false
        }
    }, [])

    // REGISTER
    const register = async (data) => {
        const response = await API.post("auth/register/", data)
        return response.data
    }

    // LOGIN
    const login = async (data) => {
        const response = await API.post("auth/login/", data)

        setUser({
            username: response.data.username,
            photo: response.data.photo
        })

        return response.data
    }

    // LOGOUT
    const logout = async () => {
        const response = await API.post("auth/logout/")

        setUser(null)
        setTasks([])

        return response.data
    }

    // GET USER PROFILE
    const getProfile = async () => {
        const response = await API.get("auth/user/")

        setUser({
            username: response.data.username,
            photo: response.data.photo,
            tasks: response.data.tasks
        })

        setTasks(response.data.tasks)

        return response.data
    }

    // UPDATE USER PROFILE
    const updateProfile = async (data) => {
        const response = await API.patch("auth/update_profile/", data)

        setUser((prev) => ({
            ...prev,
            username: response.data.username,
            photo: response.data.photo
        }))

        return response.data
    }

    // CHANGE PASSWORD
    const changePassword = async (data) => {
        const response = await API.post("auth/change_password/", data)
        return response.data
    }

    // GET TASKS
    const getTasks = async () => {
        const response = await API.get("tasks/")

        setTasks(response.data)

        return response.data
    }

    // CREATE TASK
    const createTask = async (data) => {
        const response = await API.post("tasks/", data)

        setTasks((prev) => [...prev, response.data])

        return response.data
    }

    // UPDATE TASK
    const updateTask = async (id, data) => {
        const response = await API.patch(`tasks/${id}/`, data)

        setTasks((prev) =>
            prev.map((task) =>
                task.id === id ? response.data : task
            )
        )

        return response.data
    }

    // DELETE TASK
    const deleteTask = async (id) => {
        const response = await API.delete(`tasks/${id}/`)

        setTasks((prev) =>
            prev.filter((task) => task.id !== id)
        )

        return response.data
    }

    const value = {
        user,
        setUser,
        tasks,
        isLoading,
        register,
        login,
        logout,
        getProfile,
        updateProfile,
        changePassword,
        getTasks,
        createTask,
        updateTask,
        deleteTask
    }

    return (
        <APIContext.Provider value={value}>
            {children}
        </APIContext.Provider>
    )
}

// CUSTOM HOOK
export function useAPI() {
    const context = useContext(APIContext)

    if (!context) {
        throw new Error("useAPI must be used inside APIProvider")
    }

    return context
}

export default APIContext
