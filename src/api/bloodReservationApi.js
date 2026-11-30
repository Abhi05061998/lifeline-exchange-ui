import api from "../lib/axios";

export const bookBloodReservation = async (newReservation) => {
	const response = await api.post("/bloodReservations", {
		...newReservation,
		createdAt: new Date().toISOString(),
	});
	return response.data;
};
export const fetchAllBloodReservations = async () => {
	const response = await api.get("/bloodReservations/allReservations");
	return response.data.data;
};
export const updateBloodReservationStatus = async (id, status) => {
	const response = await api.put(`officials/update/bloodReservation/${id}`, {
		status,
	});
	return response.data;
};
