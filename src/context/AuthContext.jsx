import { createContext, useState, useContext, useEffect } from "react";
import { refreshAccessTokenForDonor } from "../api/loginRegisterApi.js";
import {
	setStoredAccessToken,
	getStoredAccessToken,
} from "../lib/authToken.js";

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
	const [accessToken, setAccessToken] = useState(() => getStoredAccessToken());
	const [user, setUser] = useState(null);

	// Runs once when the app loads to check if the httpOnly cookie is still valid
	useEffect(() => {
		const loadAuth = async () => {
			try {
				// This calls your backend /refresh-token endpoint.
				// The browser automatically attaches your httpOnly cookie!
				const response = await refreshAccessTokenForDonor();
				const newToken = response.loginToken;

				setAccessToken(newToken);
				setStoredAccessToken(newToken);
			} catch (error) {
				console.log(
					"No active session or refresh token expired:",
					error?.response?.data?.message || error.message,
				);
				setAccessToken(null);
				setStoredAccessToken(null);
				setUser(null);
			}
		};
		loadAuth();
	}, []);

	// Keeps memory storage synced whenever accessToken state changes
	useEffect(() => {
		setStoredAccessToken(accessToken);
	}, [accessToken]);

	return (
		<AuthContext.Provider
			value={{ accessToken, setAccessToken, user, setUser }}>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within a provider");
	}
	return context;
};
