import api from "../lib/axios"; // Your configured axios instance

export const fetchCamps = async () => {
	const response = await api.get("/camps");
	return response.data.camps;
};
