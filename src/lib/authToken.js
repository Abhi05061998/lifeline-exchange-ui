// src/lib/authToken.js
let memoryAccessToken = null;

export const setStoredAccessToken = (token) => {
	memoryAccessToken = token;
};

export const getStoredAccessToken = () => {
	return memoryAccessToken;
};
