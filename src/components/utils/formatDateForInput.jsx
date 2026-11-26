const formatDateForInput = (rawDate) => {
	if (!rawDate) return "";
	const parsed = new Date(rawDate);
	if (Number.isNaN(parsed.getTime())) return "";

	const year = parsed.getFullYear();
	const month = String(parsed.getMonth() + 1).padStart(2, "0");
	const day = String(parsed.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
};

export default formatDateForInput;
