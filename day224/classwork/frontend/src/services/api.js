
import axios from "axios"

const API = axios.create({
    baseURL: "http://localhost:8000/api/",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
})

API.interceptors.request.use((config) => {
    const csrfToken = document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith("csrftoken="))
        ?.split("=")
        .slice(1)
        .join("=")

    if (
        csrfToken &&
        !["GET", "HEAD", "OPTIONS"].includes(config.method?.toUpperCase())
    ) {
        config.headers["X-CSRFToken"] = decodeURIComponent(csrfToken)
    }

    return config
})

API.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error("API ERROR:", error.response?.status)
        console.error("API RESPONSE:", error.response?.data)

        return Promise.reject(error)
    }
)

export default API
