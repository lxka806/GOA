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
        const data = error.response?.data

        const messages = data && typeof data === "object"
            ? Object.values(data).flat(Infinity).filter(
                (message) => typeof message === "string"
            )
            : []

        return Promise.reject(
            new Error(
                data?.detail ||
                data?.message ||
                messages.join(" ") ||
                error.message ||
                "Something went wrong."
            )
        )
    }
)

export default API