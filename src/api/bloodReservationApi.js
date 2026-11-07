import api from "../lib/axios";

export const bookBloodReservation = async (newReservation) => {
	const response = await api.post("/bloodReservations", {
		...newReservation,
		createdAt: new Date().toISOString(),
	});
	return response.data;
};
