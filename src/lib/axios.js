import axios from "axios";

const api = axios.create({
	// Automatically prefixes all requests with /api,
	// which triggers your Vite proxy to forward them to http://localhost:8000/api
	baseURL: "/api",
	withCredentials: true, // Required if your backend uses cookies for authentication
	headers: {
		"Content-Type": "application/json",
	},
});
api.interceptors.response.use(
	(response) => response, // Pass successful responses straight through
	(error) => {
		// If the backend says unauthorized (cookie expired/invalid)
		if (error.response && error.response.status === 401) {
			// Force a clean redirect to the login page
			// Using window.location ensures all React state is wiped clean
			window.location.href = "/donor/login"; // Also have to add for official login page
		}
		return Promise.reject(error);
	},
);
export default api;
