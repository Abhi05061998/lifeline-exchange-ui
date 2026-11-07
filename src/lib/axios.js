import axios from "axios";
import { getStoredAccessToken } from "../lib/authToken.js";

const api = axios.create({
	// Automatically prefixes all requests with /api,
	// which triggers your Vite proxy to forward them to http://localhost:8000/api
	baseURL: "/api",
	withCredentials: true, // Required if your backend uses cookies for authentication
	headers: {
		"Content-Type": "application/json",
	},
});
// Request Interceptor: Automatically attaches the Bearer token to every request
api.interceptors.request.use(
	(config) => {
		const token = getStoredAccessToken();
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	},
);
export default api;
