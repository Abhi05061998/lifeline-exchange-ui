import { jsPDF } from "jspdf";
import html2canvas from "html2canvas-pro";

export const generateReceiptPDF = async (patientName) => {
	try {
		const element = document.getElementById("receipt-content");
		if (!element) return;

		// Capture the DOM element directly using html2canvas-pro (fully oklch-compatible)
		const canvas = await html2canvas(element, {
			scale: 2,
			useCORS: true,
		});

		const imgData = canvas.toDataURL("image/jpeg", 0.98);

		const doc = new jsPDF({
			orientation: "portrait",
			unit: "mm",
			format: "a4",
		});

		const pageWidth = doc.internal.pageSize.getWidth();
		const pageHeight = doc.internal.pageSize.getHeight();

		// Calculate proportional height to keep the receipt aspect ratio correct
		const imgWidth = pageWidth - 20; // 10mm margins on each side
		const imgHeight = (canvas.height * imgWidth) / canvas.width;

		doc.addImage(imgData, "JPEG", 10, 10, imgWidth, imgHeight);

		const safeName =
			typeof patientName === "string" ?
				patientName.replace(/\s+/g, "_")
			:	"Patient";

		doc.save(`Receipt_${safeName}.pdf`);
	} catch (error) {
		console.error("Error generating PDF:", error);
	}
};
