import api from "../lib/axios";

export const aiChatFunction = async (message, history) => {
	const { data } = await api.post("/ai/chat", {
		message,
		history,
	});
	return data;
};
