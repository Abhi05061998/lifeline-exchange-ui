import api from "../lib/axios";

export const fetchDonorProfile = async () => {
	const response = await api.get("/dashboard/donor");
	return response.data;
};
export const fetchOfficialProfile = async () => {
	const response = await api.get("/dashboard/official");
	return response.data;
};
export const donorLogout = async () => {
	const response = await api.post("/donors/logout");
	return response.data;
};
export const donorUpdateProfile = async (updatedData) => {
	const response = await api.put("/dashboard/donor/update", updatedData);
	return response.data;
};
export const fetchDonorHistory = async () => {
	const response = await api.get("/donors/donationHistory");
	return response.data;
};
