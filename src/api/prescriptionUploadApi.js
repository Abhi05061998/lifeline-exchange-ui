import api from "../lib/axios";

export const prescriptionUpload = async (formData) => {
	const response = await api.post("/upload", formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
	return response.data;
};
