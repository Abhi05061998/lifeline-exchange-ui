import api from "../lib/axios";

export const fetchAllBloodBanks = async () => {
	try {
		const response = await api.get("/bloodBanks");
		return response.data.data;
	} catch (error) {
		console.error(error);
	}
};
export const fetchBloodBankById = async (id) => {
	try {
		const response = await api.get(`/bloodBanks/${id}`);
		return response.data.data;
	} catch (error) {
		console.error(error);
	}
};
export const createBloodBank = async (data) => {
	try {
		const response = await api.post("/officials/createBloodBank", data);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
export const deleteBloodBank = async (id) => {
	try {
		const response = await api.delete(`officials/deleteBloodBank/${id}`);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
export const updateBloodBank = async (id, updatedData) => {
	try {
		const response = await api.put(
			`officials/updateBloodBank/${id}`,
			updatedData,
		);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
