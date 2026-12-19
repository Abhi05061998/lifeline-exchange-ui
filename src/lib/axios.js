import axios from "axios";

const api = axios.create({
	// Automatically prefixes all requests with /api,
	// which triggers your Vite proxy to forward them to http://localhost:8000/api
	baseURL: import.meta.env.VITE_API_URL || "/api",
	withCredentials: true, // Required if your backend uses cookies for authentication
	headers: {
		"Content-Type": "application/json",
	},
});
api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response && error.response.status === 401) {
			const requestUrl = error.config?.url || "";
			const currentPath = window.location.pathname || "";

			const isOfficialContext =
				requestUrl.includes("/official") || currentPath.startsWith("/official");

			const loginPath = isOfficialContext ? "/official/login" : "/donor/login";

			// Avoid infinite redirect loops if already on a login page
			if (currentPath !== "/official/login" && currentPath !== "/donor/login") {
				window.location.href = loginPath;
			}
		}

		return Promise.reject(error);
	},
);
export default api;
