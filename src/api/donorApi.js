import api from "../lib/axios";

export const fetchAllDonors = async () => {
	try {
		const response = await api.get("/officials/allDonors");
		return response.data;
	} catch (error) {
		console.error("Error fetching donors:", error);
		throw error;
	}
};
export const updateDonorRecord = async (id, status) => {
	try {
		const response = await api.put(`/officials/updateDonorStatus/${id}`, {
			status,
		});
		return response.data;
	} catch (error) {
		console.error("Error fetching donors:", error);
		throw error;
	}
};
