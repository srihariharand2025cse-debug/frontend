import axios from "axios";

export const TOKEN_STORAGE_KEY = "pulseworks_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function getApiErrorMessage(error, fallback = "Something went wrong.") {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      (error.response
        ? `Request failed with status ${error.response.status}.`
        : "Unable to connect to the API. Check the backend and VITE_API_BASE_URL.")
    );
  }

  return error instanceof Error ? error.message : fallback;
}

export function getTaskCounts(tasks) {
  return {
    total: tasks.length,
    pending: tasks.filter((task) => task.status === "pending").length,
    inProgress: tasks.filter((task) => task.status === "in_progress").length,
    completed: tasks.filter((task) => task.status === "completed").length,
  };
}

export default api;
