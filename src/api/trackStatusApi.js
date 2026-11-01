import api from "./axios";

export const fetchTrackStatus = async (serviceType) => {
	try {
		const response = await api.post("/trackStatus", {
			serviceType,
		});
		return response.data;
	} catch (error) {
		// Pass along the backend error message if available, else generic error
		const message =
			error.response?.data?.message ||
			error.message ||
			"Failed to fetch status";
		throw new Error(message);
	}
};
