import api from "./axios";

export const fetchCamps = async () => {
	const response = await api.get("/camps");
	return response.data.camps;
};
