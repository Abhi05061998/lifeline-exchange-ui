import api from "../lib/axios";

export const createCamp = async (payload) => {
	const response = await api.post("/camps/create", payload);
	return response.data;
};
export const fetchCamps = async () => {
	const response = await api.get("/camps");
	return response.data.camps;
};

export const fetchCampById = async (id) => {
	const response = await api.get(`/camps/${id}`);
	return response.data;
};

export const updateCampById = async (id, payload) => {
	const response = await api.put(`/camps/update/${id}`, payload);
	return response.data;
};
export const deleteCampById = async (id) => {
	const response = await api.delete(`/camps/delete/${id}`);
	return response.data;
};
