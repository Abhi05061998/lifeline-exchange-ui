import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import AppLogo from "../components/ui/AppLogo.jsx"; // Adjust path to your AppLogo component
import { generateReceiptPDF } from "../components/utils/receiptPdf.js";
import { fetchBloodBankById } from "../api/bloodBankApi.js";

const Receipt = () => {
	const location = useLocation();
	const navigate = useNavigate();

	// Retrieve reservation data passed from the booking form
	const reservedPatientDetails = location.state?.reservation.reservation;
	console.log(reservedPatientDetails);
	const { data: fetchedBloodBank } = useQuery({
		queryKey: ["fetchedBloodBank"],
		queryFn: () => fetchBloodBankById(reservedPatientDetails.bloodBankId),
	});
	// Fallback if accessed directly without data
	if (!reservedPatientDetails) {
		return (
			<>
				<Header />
				<div className="bg-slate-50 min-h-screen py-6 px-4 flex flex-col items-center">
					<div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md w-full">
						<h2 className="text-xl font-bold text-slate-800 mb-2">
							No Receipt Found
						</h2>
						<p className="text-slate-500 text-sm mb-6">
							It looks like you haven't completed a reservation or the session
							data expired.
						</p>
						<button
							onClick={() => navigate("/")}
							className="bg-red-600 hover:bg-red-700 cursor-pointer text-white font-medium px-6 py-2.5 rounded-xl transition">
							Go Back Home
						</button>
					</div>
				</div>
				<Footer />
			</>
		);
	}

	// Helper to format deadline to IST
	const formatToIST = (dateString) => {
		if (!dateString) return "N/A";
		return new Date(dateString).toLocaleString("en-IN", {
			timeZone: "Asia/Kolkata",
			dateStyle: "medium",
			timeStyle: "short",
		});
	};

	const handleDownloadPDF = async (reservedPatientDetails) => {
		// You will call your html2canvas + jsPDF function here later!
		await generateReceiptPDF(reservedPatientDetails);
	};

	return (
		<>
			<Header />
			<div className="min-h-screen bg-slate-50 py-12 px-4 flex flex-col items-center">
				{/* HIDDEN LOGO CONTAINER FOR html2canvas TO CAPTURE */}
				<div
					id="pdf-logo"
					className="hidden">
					<AppLogo />
				</div>

				<div className="max-w-xl w-full bg-white shadow-xl rounded-2xl p-8 border border-slate-100">
					{/* Success Header */}
					<div className="text-center mb-8">
						<div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 text-green-600 rounded-full text-2xl font-bold mb-3 shadow-inner">
							✓
						</div>
						<h1 className="text-2xl font-bold text-slate-800">
							Reservation Successful!
						</h1>
						<p className="text-slate-500 text-sm mt-1">
							Your blood unit{reservedPatientDetails.unitsNeeded > 1 ? "s" : ""}{" "}
							has been successfully placed on hold.
						</p>
					</div>

					{/* Details Summary Card */}
					<div className="bg-slate-50 rounded-xl p-6 mb-8 space-y-4 border border-slate-200 text-sm">
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">Patient Name :</span>
							<span className="font-semibold text-slate-800">
								{reservedPatientDetails.patientName}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">
								Blood Bank Name :
							</span>
							<span className="font-semibold text-slate-800">
								{reservedPatientDetails.hospitalName}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">
								Hospital Name :
							</span>
							<span className="font-semibold text-slate-800">
								{reservedPatientDetails.hospitalName}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">
								Blood Bank Name :
							</span>
							<span className="font-semibold text-slate-800">
								{fetchedBloodBank.name}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">
								Blood Group Required :
							</span>
							<span className="font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-md">
								{reservedPatientDetails.bloodGroupRequired}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">Units Needed :</span>
							<span className="font-semibold text-slate-800">
								{reservedPatientDetails.unitsNeeded} Unit
								{reservedPatientDetails.unitsNeeded > 1 ? "s" : ""}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 pb-3">
							<span className="text-slate-500 font-medium">Status:</span>
							<span className="font-semibold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-md">
								{reservedPatientDetails.status}
							</span>
						</div>
						<div className="flex justify-between pt-1">
							<span className="text-slate-500 font-medium">Deadline :</span>
							<span className="font-semibold text-slate-800">
								{formatToIST(reservedPatientDetails.reservationDeadline)}
							</span>
						</div>
					</div>

					{/* Action Buttons */}
					<div className="flex flex-col sm:flex-row gap-3">
						<button
							onClick={handleDownloadPDF}
							className="cursor-pointer flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2">
							📥 Download PDF Receipt
						</button>
						<button
							onClick={() => navigate("/track-status")}
							className="cursor-pointer flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-xl transition flex items-center justify-center">
							Track Status
						</button>
					</div>
				</div>
			</div>
			<Footer />
		</>
	);
};

export default Receipt;
