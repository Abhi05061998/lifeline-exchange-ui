import api from "./axios";

export const fetchBloodReservationTrackStatus = async (payload) => {
	try {
		const response = await api.post("/trackStatus", payload);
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
export const fetchDonationRegistrationTrackStatus = async (
	serviceType,
	identifier,
) => {
	try {
		const response = await api.post("/trackStatus", {
			serviceType,
			identifier,
		});
		return response;
	} catch (error) {
		// Pass along the backend error message if available, else generic error
		const message =
			error.response?.data?.message ||
			error.message ||
			"Failed to fetch status";
		throw new Error(message);
	}
};
