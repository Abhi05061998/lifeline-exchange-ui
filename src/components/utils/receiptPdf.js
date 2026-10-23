import jsPDF from "jspdf";

export const generateReservationPDF = (reservation) => {
	const doc = new jsPDF();
	const img = new Image();
	img.src = "/logo.png"; // Path to your colored logo in the public folder

	img.onload = () => {
		// 1. Add Logo
		doc.addImage(img, "PNG", 20, 15, 25, 25);

		// 2. Header
		doc.setFont("helvetica", "bold");
		doc.setFontSize(18);
		doc.text("LIFELINE EXCHANGE", 50, 25);

		doc.setFontSize(11);
		doc.setFont("helvetica", "normal");
		doc.text("Official Reservation Receipt", 50, 32);

		doc.line(20, 45, 190, 45); // Divider line

		// 3. Patient Details
		doc.setFont("helvetica", "bold");
		doc.text("Patient & Hospital Information", 20, 55);

		doc.setFont("helvetica", "normal");
		doc.text(`Patient Name: ${reservation.patientName}`, 20, 65);
		doc.text(`Hospital Name: ${reservation.hospitalName}`, 20, 73);
		doc.text(`Contact Number: ${reservation.contactNumber}`, 20, 81);
		doc.text(`Contact Email: ${reservation.contactEmail}`, 20, 89);

		// 4. Reservation Details
		doc.setFont("helvetica", "bold");
		doc.text("Reservation Details", 20, 105);

		doc.setFont("helvetica", "normal");
		doc.text(
			`Blood Group Required: ${reservation.bloodGroupRequired}`,
			20,
			115,
		);
		doc.text(`Units Needed: ${reservation.unitsNeeded}`, 20, 123);
		doc.text(`Status: ${reservation.status}`, 20, 131);

		const formattedDeadline = new Date(
			reservation.reservationDeadline,
		).toLocaleString("en-IN", {
			timeZone: "Asia/Kolkata",
			dateStyle: "medium",
			timeStyle: "short",
		});
		doc.text(`Deadline: ${formattedDeadline} IST`, 20, 139);

		// 5. Footer Notice
		doc.setFontSize(9);
		doc.setTextColor(100);
		doc.text(
			"This is a system-generated receipt for Lifeline Exchange.",
			20,
			175,
		);

		// Save PDF
		doc.save(`Reservation_${reservation.patientName}.pdf`);
	};

	img.onerror = () => {
		console.error("Failed to load logo for PDF generation.");
	};
};
