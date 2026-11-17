import api from "../lib/axios";

export const donorLogin = async (identifier, password) => {
	try {
		const response = await api.post("/donors/login", { identifier, password });
		return response.data;
	} catch (error) {
		console.error("Error logging in donor:", error);
		throw error;
	}
};

export const donorRegister = async (formData) => {
	try {
		const response = await api.post("/donors/register", formData);
		return response.data;
	} catch (error) {
		console.error("Error registering donor:", error);
		throw error;
	}
};
