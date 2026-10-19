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

export default api;
