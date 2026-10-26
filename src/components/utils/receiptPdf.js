import { jsPDF } from "jspdf";

export const generateReceiptPDF = (reservation) => {
	try {
		const doc = new jsPDF({
			orientation: "portrait",
			unit: "mm",
			format: "a4",
		});

		// 1. Draw custom logo badge (Red rounded square with white cross)
		doc.setFillColor(220, 38, 38); // Tailwind red-600
		doc.roundedRect(15, 12, 12, 12, 3, 3, "F");

		doc.setTextColor(255, 255, 255);
		doc.setFont("helvetica", "bold");
		doc.setFontSize(14);
		doc.text("+", 19.5, 20);

		// 2. Document Header Text
		doc.setFont("helvetica", "bold");
		doc.setFontSize(20);
		doc.setTextColor(220, 38, 38);
		doc.text("Lifeline Exchange", 32, 21);

		doc.setFontSize(10);
		doc.setFont("helvetica", "normal");
		doc.setTextColor(100, 100, 100);
		doc.text("Official Blood Reservation Receipt", 32, 27);

		// 3. Divider Line
		doc.setDrawColor(200, 200, 200);
		doc.line(15, 35, 195, 35);

		// 4. Reservation Summary Title
		let startY = 45;
		doc.setFontSize(12);
		doc.setFont("helvetica", "bold");
		doc.setTextColor(30, 41, 59);
		doc.text("Reservation Summary", 15, startY);

		// 5. Details Rows with dynamic Y incrementing (prevents overlapping)
		startY += 10;

		const details = [
			["Patient Name:", reservation?.patientName],
			["Hospital Name:", reservation?.hospitalName],
			["Blood Group Required:", reservation?.bloodGroupRequired],
			["Units Needed:", `${reservation?.unitsNeeded || 1} Unit(s)`],
			["Reservation Status:", reservation?.status],
			[
				"Deadline (IST):",
				reservation?.reservationDeadline ?
					new Date(reservation.reservationDeadline).toLocaleString("en-IN", {
						timeZone: "Asia/Kolkata",
						dateStyle: "medium",
						timeStyle: "short",
					})
				:	"N/A",
			],
		];

		doc.setFontSize(10);
		details.forEach(([label, value]) => {
			doc.setFont("helvetica", "bold");
			doc.setTextColor(100, 116, 139);
			doc.text(label, 15, startY);

			doc.setFont("helvetica", "normal");
			doc.setTextColor(30, 41, 59);
			doc.text(String(value || "N/A"), 75, startY);

			startY += 10; // Clean vertical spacing step for each row
		});

		// 6. Footer Note & Bottom Divider
		startY += 5;
		doc.setDrawColor(226, 232, 240);
		doc.line(15, startY, 195, startY);

		startY += 10;
		doc.setFontSize(9);
		doc.setTextColor(148, 163, 184);
		doc.text(
			"This is a computer-generated official receipt from Lifeline Exchange.",
			15,
			startY,
		);

		// 7. Safe filename generation and save
		const rawName = reservation?.patientName || "Patient";
		const safePatientName =
			typeof rawName === "string" ? rawName.replace(/\s+/g, "_") : "Patient";

		doc.save(`Receipt_${safePatientName}.pdf`);
	} catch (error) {
		console.error("Error generating PDF:", error);
	}
};
