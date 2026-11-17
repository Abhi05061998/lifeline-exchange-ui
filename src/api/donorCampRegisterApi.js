import api from "../lib/axios";

export const donorCampRegister = async (campId) => {
	const response = await api.post("/donorCampRegister/", { campId });
	return response.data;
};
