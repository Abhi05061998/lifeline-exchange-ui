import api from "../lib/axios";

export const fetchAllBloodBanks = async () => {
	const response = await api.get("/bloodBanks");
	return response.data.data;
};
export const fetchBloodBankById = async (id) => {
	const response = await api.get(`/bloodBanks/${id}`);
	return response.data.data;
};
