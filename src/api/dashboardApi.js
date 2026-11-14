import api from "../lib/axios";

export const fetchDonorProfile = async () => {
	try {
		const response = await api.get("/dashboard/donor");
		return response.data;
	} catch (error) {
		console.error("Failed to fetch donor profile:", error);
	}
};
export const donorLogout = async () => {
	try {
		const response = await api.post("/donors/logout");
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
export const donorUpdateProfile = async (updatedData) => {
	try {
		const response = await api.put("/dashboard/donor/update", updatedData);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
export const fetchDonorHistory = async () => {
	try {
		const response = await api.get("/donors/donationHistory");
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
export const fetchDonorProfileStats = async () => {
	try {
		const response = await api.get("/donors/profileStats");
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
