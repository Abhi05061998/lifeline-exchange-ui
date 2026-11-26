import api from "../lib/axios";

export const fetchAllBloodBanks = async () => {
	const response = await api.get("/bloodBanks");
	return response.data.data;
};
export const fetchBloodBankById = async (id) => {
	const response = await api.get(`/bloodBanks/${id}`);
	return response.data.data;
};
export const createBloodBank = async (data) => {
	const response = await api.post("/officials/createBloodBank", data);
	return response.data;
};
export const deleteBloodBank = async (id) => {
	const response = await api.delete(`officials/deleteBloodBank/${id}`);
	return response.data;
};
export const updateBloodBank = async (id, updatedData) => {
	const response = await api.put(
		`officials/updateBloodBank/${id}`,
		updatedData,
	);
	return response.data;
};
