import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import AppLogo from "../components/ui/AppLogo.jsx"; // Adjust path to your AppLogo component
import { fetchBloodBankById } from "../api/bloodBankApi.js";

const Receipt = () => {
	const location = useLocation();
	const navigate = useNavigate();

	// Retrieve reservation data safely with optional chaining
	const reservedPatientDetails = location.state?.reservation?.reservation;

	const { data: fetchedBloodBank } = useQuery({
		queryKey: ["fetchedBloodBank", reservedPatientDetails?.bloodBankId],
		queryFn: () => fetchBloodBankById(reservedPatientDetails?.bloodBankId),
		enabled: !!reservedPatientDetails?.bloodBankId,
		onError: (err) => console.error("Blood bank fetch error:", err),
	});

	// Fallback if accessed directly without data
	if (!reservedPatientDetails) {
		return (
			<>
				<Header />
				<div
					style={{
						backgroundColor: "#f8fafc",
						minHeight: "100vh",
						padding: "24px 16px",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
					}}>
					<div
						style={{
							backgroundColor: "#ffffff",
							padding: "32px",
							borderRadius: "16px",
							boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
							border: "1px solid #e2e8f0",
							textAlign: "center",
							maxWidth: "448px",
							width: "100%",
						}}>
						<h2
							style={{
								fontSize: "20px",
								fontWeight: "bold",
								color: "#1e293b",
								marginBottom: "8px",
							}}>
							No Receipt Found
						</h2>
						<p
							style={{
								color: "#64748b",
								fontSize: "14px",
								marginBottom: "24px",
							}}>
							It looks like you haven't completed a reservation or the session
							data expired.
						</p>
						<button
							onClick={() => navigate("/")}
							style={{
								backgroundColor: "#dc2626",
								color: "#ffffff",
								fontWeight: "500",
								padding: "10px 24px",
								borderRadius: "12px",
								border: "none",
								cursor: "pointer",
							}}>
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

<<<<<<< HEAD
	// const handleDownloadPDF = async (reservedPatientDetails) => {
	// 	// You will call your html2canvas + jsPDF function here later!
	// 	await generateReceiptPDF(reservedPatientDetails);
	// };
=======
	const handleDownloadPDF = async () => {
		await generateReceiptPDF(reservedPatientDetails.patientName);
	};
>>>>>>> 4d3a38f671d1782d1f8c6454ef6f92c4e25ef63b

	return (
		<>
			<Header />
			<div
				style={{
					minHeight: "100vh",
					backgroundColor: "#f8fafc",
					padding: "48px 16px",
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
				}}>
				{/* HIDDEN LOGO CONTAINER FOR html2canvas TO CAPTURE */}
				<div
					id="pdf-logo"
					style={{ display: "none" }}>
					<AppLogo />
				</div>

				{/* PDF CONTENT WRAPPER - Inline styles prevent oklch crashes */}
				<div
					id="receipt-content"
					style={{
						backgroundColor: "#ffffff",
						color: "#1e293b",
						padding: "32px",
						borderRadius: "16px",
						border: "1px solid #e2e8f0",
						maxWidth: "576px",
						width: "100%",
						fontFamily: "Arial, sans-serif",
					}}>
					{/* Centered Logo Container */}
					<div
						style={{
							display: "flex",
							justifyContent: "center",
							alignItems: "center",
							marginBottom: "24px",
						}}>
						<AppLogo />
					</div>

					{/* Success Header */}
					<div style={{ textAlign: "center", marginBottom: "32px" }}>
						<div
							style={{
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								width: "64px",
								height: "64px",
								backgroundColor: "#dcfce7",
								color: "#16a34a",
								borderRadius: "50%",
								fontSize: "24px",
								fontWeight: "bold",
								marginBottom: "12px",
							}}>
							✓
						</div>
						<h1
							style={{
								fontSize: "24px",
								fontWeight: "bold",
								color: "#1e293b",
								margin: 0,
							}}>
							Reservation Successful!
						</h1>
						<p style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>
							Your blood unit{reservedPatientDetails.unitsNeeded > 1 ? "s" : ""}{" "}
							has been successfully placed on hold.
						</p>
					</div>

					{/* Details Summary Card */}
					<div
						style={{
							backgroundColor: "#f8fafc",
							borderRadius: "12px",
							padding: "24px",
							marginBottom: "32px",
							border: "1px solid #e2e8f0",
							fontSize: "14px",
						}}>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								borderBottom: "1px solid #e2e8f0",
								paddingBottom: "12px",
								marginBottom: "12px",
							}}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Patient Name :
							</span>
							<span style={{ fontWeight: "600", color: "#1e293b" }}>
								{reservedPatientDetails.patientName}
							</span>
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								borderBottom: "1px solid #e2e8f0",
								paddingBottom: "12px",
								marginBottom: "12px",
							}}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Hospital Name :
							</span>
							<span style={{ fontWeight: "600", color: "#1e293b" }}>
								{reservedPatientDetails.hospitalName}
							</span>
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								borderBottom: "1px solid #e2e8f0",
								paddingBottom: "12px",
								marginBottom: "12px",
							}}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Blood Bank Name :
							</span>
							<span style={{ fontWeight: "600", color: "#1e293b" }}>
								{fetchedBloodBank?.name || "Loading..."}
							</span>
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								borderBottom: "1px solid #e2e8f0",
								paddingBottom: "12px",
								marginBottom: "12px",
							}}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Blood Group Required :
							</span>
							<span
								style={{
									fontWeight: "bold",
									color: "#dc2626",
									backgroundColor: "#fee2e2",
									padding: "2px 8px",
									borderRadius: "6px",
								}}>
								{reservedPatientDetails.bloodGroupRequired}
							</span>
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								borderBottom: "1px solid #e2e8f0",
								paddingBottom: "12px",
								marginBottom: "12px",
							}}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Units Needed :
							</span>
							<span style={{ fontWeight: "600", color: "#1e293b" }}>
								{reservedPatientDetails.unitsNeeded} Unit
								{reservedPatientDetails.unitsNeeded > 1 ? "s" : ""}
							</span>
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								borderBottom: "1px solid #e2e8f0",
								paddingBottom: "12px",
								marginBottom: "12px",
							}}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Status:
							</span>
							<span
								style={{
									fontWeight: "600",
									color: "#d97706",
									backgroundColor: "#fef3c7",
									padding: "2px 8px",
									borderRadius: "6px",
								}}>
								{reservedPatientDetails.status}
							</span>
						</div>
						<div style={{ display: "flex", justifyContent: "space-between" }}>
							<span style={{ color: "#64748b", fontWeight: "500" }}>
								Deadline :
							</span>
							<span style={{ fontWeight: "600", color: "#1e293b" }}>
								{formatToIST(reservedPatientDetails.reservationDeadline)}
							</span>
						</div>
					</div>

<<<<<<< HEAD
					{/* Action Buttons */}
					<div className="flex flex-col sm:flex-row gap-3">
						<button
							// onClick={handleDownloadPDF}
							className="cursor-pointer flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2">
							📥 Download PDF Receipt
						</button>
						<button
							onClick={() => navigate("/track-status")}
							className="cursor-pointer flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-xl transition flex items-center justify-center">
							Track Status
						</button>
					</div>
=======
					{/* Action Buttons (Outside receipt-content so they won't be printed in the PDF) */}
				</div>

				{/* Action Buttons Container */}
				<div className="max-w-xl w-full mt-6 flex flex-col sm:flex-row gap-3">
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
>>>>>>> 4d3a38f671d1782d1f8c6454ef6f92c4e25ef63b
				</div>
			</div>
			<Footer />
		</>
	);
};

export default Receipt;
