import axios from "axios"

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://live-code-be.ript.vn/api/v1"

export const api = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  withCredentials: false,
})

api.interceptors.request.use((config) => {
  // Attach bearer token if available
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token")
    if (token) {
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Normalize API errors
    const message = error?.response?.data?.message || error.message || "Unexpected error"
    return Promise.reject(new Error(message))
  }
)

export type ApiResponse<T> = {
  data: T
}
