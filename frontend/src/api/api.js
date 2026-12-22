import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Only a bad session signs the user out. A wrong password or account PIN also
// returns 401 (INVALID_CREDENTIALS) and must stay on the current screen.
const SESSION_ERRORS = ["TOKEN_EXPIRED", "INVALID_TOKEN", "USER_NOT_FOUND"];

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (SESSION_ERRORS.includes(error.response?.data?.error)) {
      window.dispatchEvent(new Event("session-expired"));
    }
    return Promise.reject(error);
  }
);

// Backend errors are { error, message }; validation errors are { detail: [...] }.
export function errorMessage(error) {
  if (!error.response) {
    return "Can't reach the server. Check that the backend is running.";
  }
  const { message, detail } = error.response.data ?? {};
  if (message) return message;
  if (Array.isArray(detail)) {
    return detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join(". ");
  }
  return detail || "Something went wrong. Please try again.";
}

export default API;
