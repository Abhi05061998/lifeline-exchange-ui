import api from "./axios";

export const fetchAllBloodBanks = async () => {
	const response = await api.get("/bloodBanks");
	return response.data.data;
};
