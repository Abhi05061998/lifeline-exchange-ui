import api from "../lib/axios";

export const fetchAllOfficials = async () => {
	const { data } = await api.get("/officials");
	return data;
};

export const fetchOfficialById = async (id) => {
	const { data } = await api.get(`/officials/${id}`);
	return data;
};
export const officialLogin = async (identifier, password) => {
	try {
		const response = await api.post("/officials/login", {
			identifier,
			password,
		});
		return response.data;
	} catch (error) {
		console.error("Error logging in donor:", error);
		throw error;
	}
};
export const officialLogout = async () => {
	try {
		const response = await api.post("/officials/logout");
		return response.data;
	} catch (error) {
		console.error("Error logging in donor:", error);
		throw error;
	}
};
export const registerOfficialRequest = async (payload) => {
	const { data } = await api.post("/officials/register", payload);
	return data;
};

export const updateOfficialByIdRequest = async ({ id, payload }) => {
	const { data } = await api.put(`/officials/update/${id}`, payload);
	return data;
};
