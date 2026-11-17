import api from "../lib/axios";

export const bookBloodReservation = async (newReservation) => {
	try {
		const response = await api.post("/bloodReservations", {
			...newReservation,
			createdAt: new Date().toISOString(),
		});
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
export const fetchAllBloodReservations = async (req, res) => {
	try {
		const response = await api.get("/bloodReservations/allReservations");
		return response.data.data;
	} catch (error) {
		console.error(error);
	}
};
