import api from "../lib/axios";

export const fetchAllCampRegistrations = async () => {
	const response = await api.get("/donorCampRegister/getAllCampRegistrations");
	return response.data.registrations;
};
export const updateDonorCampRegistration = async (id, status) => {
	console.log(id, status);
	const response = await api.put(
		`/donorCampRegister/updateDonorCampRegistration/${id}`,
		{ status },
	);
	return response.data;
};
