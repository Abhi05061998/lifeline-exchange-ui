import { useState } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import { useMutation } from "@tanstack/react-query";
import {
	fetchBloodReservationTrackStatus,
	fetchDonationRegistrationTrackStatus,
} from "../api/trackStatusApi.js";
import getDateTimeComponents from "../components/utils/getDateTimeComponents.js";

export default function TrackStatus() {
	const [identifier, setIdentifier] = useState("");
	const [reservationResult, setReservationResult] = useState(null);
	const [donationRegistrationResult, setDonationRegistrationResult] =
		useState(null);
	const [hasSearched, setHasSearched] = useState(false);
	const [serviceType, setServiceType] = useState("");
	const payload = { serviceType, identifier };
	const { mutateAsync: bloodReservation, isPending: ISPENDING } = useMutation({
		mutationFn: (payload) => fetchBloodReservationTrackStatus(payload),
		onSuccess: () => {
			setHasSearched(true);
			console.log("Tracking Successful");
		},
	});
	const { mutateAsync: DonationRegistration, isPending } = useMutation({
		mutationFn: (payload) => fetchDonationRegistrationTrackStatus(payload),
		onSuccess: (data) => {
			setHasSearched(true);
			console.log("Tracking Successful");
			console.log(data);
		},
	});

	const handleSearch = async (e) => {
		if (serviceType === "bloodReservation") {
			try {
				e.preventDefault();
				if (!identifier.trim()) return;
				const response = await bloodReservation(payload);
				const patientDetails = response.reservationDetails[0];
				setReservationResult({
					id: patientDetails._id,
					patientName: patientDetails.patientName,
					patientContactNumber: patientDetails.contactNumber,
					patientContactEmail: patientDetails.contactEmail || "-",
					bloodGroupRequired: patientDetails.bloodGroupRequired,
					unitsNeeded: patientDetails.unitsNeeded,
					hospitalName: patientDetails.hospitalName,
					bloodBankName: patientDetails.bloodBankId.name,
					bloodBankAddress: `${patientDetails.bloodBankId.address}, ${patientDetails.bloodBankId.city}, ${patientDetails.bloodBankId.state}`,
					bloodBankContactNumber: patientDetails.bloodBankId.contactNumber,
					bloodBankLocation: patientDetails.bloodBankId.mapLocation,
					status: patientDetails.status,
					BookingDate: getDateTimeComponents(patientDetails.createdAt),
					reservationDeadline: getDateTimeComponents(
						patientDetails.reservationDeadline,
					),
					prescriptionUrl: patientDetails.doctorPrescriptionUrl,
				});
			} catch (error) {
				console.error("Error fetching reservation status:", error);
				setReservationResult(null);
			} finally {
				setHasSearched(true);
			}
		}
		if (serviceType === "donationRegistration") {
			try {
				e.preventDefault();
				if (!identifier.trim()) return;
				const response = await DonationRegistration(payload);
				const patientDetails = response;
				// setDonationRegistrationResult({
				// 	id: patientDetails._id,
				// 	patientName: patientDetails.patientName,
				// 	patientContactNumber: patientDetails.contactNumber,
				// 	patientContactEmail: patientDetails.contactEmail || "-",
				// 	bloodGroupRequired: patientDetails.bloodGroupRequired,
				// 	unitsNeeded: patientDetails.unitsNeeded,
				// 	hospitalName: patientDetails.hospitalName,
				// 	bloodBankName: patientDetails.bloodBankId.name,
				// 	bloodBankAddress: `${patientDetails.bloodBankId.address}, ${patientDetails.bloodBankId.city}, ${patientDetails.bloodBankId.state}`,
				// 	bloodBankContactNumber: patientDetails.bloodBankId.contactNumber,
				// 	bloodBankLocation: patientDetails.bloodBankId.mapLocation,
				// 	status: patientDetails.status,
				// 	BookingDate: getDateTimeComponents(patientDetails.createdAt),
				// 	reservationDeadline: getDateTimeComponents(
				// 		patientDetails.reservationDeadline,
				// 	),
				// 	prescriptionUrl: patientDetails.doctorPrescriptionUrl,
				// });
			} catch (error) {
				console.error("Error fetching donation status:", error);
				setDonationRegistrationResult(null);
			} finally {
				setHasSearched(true);
			}
		}
	};
	// Helper function for dynamic status badge colors
	const getStatusBadge = (status) => {
		switch (status) {
			case "Approved":
			case "Reserved":
			case "Donated":
				return "bg-emerald-100 text-emerald-800 border-emerald-300";
			case "Pending":
			case "Cross matching":
			case "Not Donated":
				return "bg-amber-100 text-amber-800 border-amber-300";
			case "Fulfilled":
				return "bg-blue-100 text-blue-800 border-blue-300";
			case "Cancelled":
			case "Rejected":
			case "Deadline Expired":
				return "bg-rose-100 text-rose-800 border-rose-300";
			default:
				return "bg-gray-100 text-gray-800 border-gray-300";
		}
	};

	return (
		<>
			<Header />
			<div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
				<div className="max-w-3xl mx-auto space-y-8">
					{/* Page Header */}
					<div className="text-center space-y-2">
						<h1 className="text-3xl font-bold tracking-tight text-slate-900">
							Track Blood Donation & Reservation Status
						</h1>
						<p className="text-slate-600">
							Enter your Reservation ID or registered contact number to check
							live status updates.
						</p>
					</div>

					{/* Select Box Card */}
					<div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
						<div className="relative flex-1">
							<select
								className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white"
								name="serviceType"
								onChange={(e) => setServiceType(e.target.value)}
								value={serviceType}
								required>
								<option value="">-- Choose Service Type --</option>
								<option value="bloodReservation">Blood Reservation</option>
								<option value="donationRegistration">
									Blood Donation Registration
								</option>
							</select>
						</div>
					</div>
					{serviceType && (
						<div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
							<form
								onSubmit={handleSearch}
								className="flex flex-col sm:flex-row gap-3">
								<div className="relative flex-1">
									<input
										type="text"
										value={identifier}
										onChange={(e) => setIdentifier(e.target.value)}
										placeholder="Enter Reservation ID or Email or Phone Number..."
										className="w-full px-4 py-3 pl-11 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
										required
									/>
									{/* Search Icon Placeholder / SVG */}
									<svg
										className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth="2"
											d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
										/>
									</svg>
								</div>
								<button
									type="submit"
									disabled={ISPENDING}
									className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 flex items-center justify-center min-w-30">
									{isPending ?
										<svg
											className="animate-spin h-5 w-5 text-white"
											xmlns="http://www.w3.org/2000/svg"
											fill="none"
											viewBox="0 0 24 24">
											<circle
												className="opacity-25"
												cx="12"
												cy="12"
												r="10"
												stroke="currentColor"
												strokeWidth="4"></circle>
											<path
												className="opacity-75"
												fill="currentColor"
												d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
										</svg>
									:	"Track Status"}
								</button>
							</form>
						</div>
					)}

					{/* Results Section */}
					{hasSearched && serviceType === "bloodReservation" && (
						<div className="transition-all animate-fadeIn">
							{reservationResult && serviceType === "bloodReservation" ?
								/* Success Result Card */
								<div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
									{/* Card Header */}
									<div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
										<div>
											<p className="text-xs text-slate-400 uppercase tracking-wider">
												Reservation ID
											</p>
											<p className="font-mono font-semibold text-lg">
												{reservationResult.id}
											</p>
										</div>
										<span
											className={`px-3.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(reservationResult.status)}`}>
											{reservationResult.status}
										</span>
									</div>

									{/* Card Body Details */}
									<div className="p-6 sm:p-8 space-y-6">
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Patient Name
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{reservationResult.patientName}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Patient Contact Number
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{reservationResult.patientContactNumber}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Patient Contact Email
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{reservationResult.patientContactEmail}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Blood Group & Units
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													<span className="text-rose-600 font-bold">
														{reservationResult.bloodGroupRequired}
													</span>{" "}
													({reservationResult.unitsNeeded} Unit
													{reservationResult.unitsNeeded > 1 ? "s" : ""})
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Hospital Name
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{reservationResult.hospitalName}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Name
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{reservationResult.bloodBankName}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Contact Number
												</p>
												<a
													href={`tel:${reservationResult.bloodBankContactNumber}`}
													className="text-rose-600 hover:text-rose-700 font-medium underline">
													{reservationResult.bloodBankContactNumber}
												</a>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Address
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{reservationResult.bloodBankAddress}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Location
												</p>
												<a
													href={reservationResult.bloodBankLocation}
													target="_blank"
													rel="noopener noreferrer"
													className="text-sm font-medium text-rose-600 hover:text-rose-700 underline underline-offset-4">
													View Map Location &rarr;
												</a>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Reservation Deadline
												</p>
												<p className="text-base font-semibold text-rose-600 mt-0.5">
													{reservationResult.reservationDeadline}
												</p>
											</div>
										</div>

										<div className="border-t border-slate-100 pt-6 flex flex-wrap items-center justify-between gap-4">
											<div className="text-xs text-slate-500">
												Requested on:{" "}
												<span className="font-medium text-slate-700">
													{reservationResult.BookingDate}
												</span>
											</div>
											<a
												href={reservationResult.prescriptionUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="text-sm font-medium text-rose-600 hover:text-rose-700 underline underline-offset-4">
												View Uploaded Prescription &rarr;
											</a>
										</div>
									</div>
								</div>
							: (
								donationRegistrationResult &&
								serviceType === "donationRegistration"
							) ?
								<div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
									{/* Card Header */}
									<div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
										<div>
											<p className="text-xs text-slate-400 uppercase tracking-wider">
												Registration ID
											</p>
											<p className="font-mono font-semibold text-lg">
												{donationRegistrationResult.id}
											</p>
										</div>
										<span
											className={`px-3.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(donationRegistrationResult.status)}`}>
											{donationRegistrationResult.status}
										</span>
									</div>

									{/* Card Body Details */}
									<div className="p-6 sm:p-8 space-y-6">
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Patient Name
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{donationRegistrationResult.patientName}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Patient Contact Number
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{donationRegistrationResult.patientContactNumber}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Patient Contact Email
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{donationRegistrationResult.patientContactEmail}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Blood Group & Units
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													<span className="text-rose-600 font-bold">
														{donationRegistrationResult.bloodGroupRequired}
													</span>{" "}
													({donationRegistrationResult.unitsNeeded} Unit
													{donationRegistrationResult.unitsNeeded > 1 ?
														"s"
													:	""}
													)
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Hospital Name
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{donationRegistrationResult.hospitalName}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Name
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{donationRegistrationResult.bloodBankName}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Contact Number
												</p>
												<a
													href={`tel:${donationRegistrationResult.bloodBankContactNumber}`}
													className="text-rose-600 hover:text-rose-700 font-medium underline">
													{donationRegistrationResult.bloodBankContactNumber}
												</a>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Address
												</p>
												<p className="text-base font-semibold text-slate-800 mt-0.5">
													{donationRegistrationResult.bloodBankAddress}
												</p>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Assigned Blood Bank Location
												</p>
												<a
													href={donationRegistrationResult.bloodBankLocation}
													target="_blank"
													rel="noopener noreferrer"
													className="text-sm font-medium text-rose-600 hover:text-rose-700 underline underline-offset-4">
													View Map Location &rarr;
												</a>
											</div>
											<div>
												<p className="text-xs font-medium text-slate-400 uppercase">
													Reservation Deadline
												</p>
												<p className="text-base font-semibold text-rose-600 mt-0.5">
													{donationRegistrationResult.reservationDeadline}
												</p>
											</div>
										</div>

										<div className="border-t border-slate-100 pt-6 flex flex-wrap items-center justify-between gap-4">
											<div className="text-xs text-slate-500">
												Requested on:{" "}
												<span className="font-medium text-slate-700">
													{donationRegistrationResult.BookingDate}
												</span>
											</div>
											<a
												href={donationRegistrationResult.prescriptionUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="text-sm font-medium text-rose-600 hover:text-rose-700 underline underline-offset-4">
												View Uploaded Prescription &rarr;
											</a>
										</div>
									</div>
								</div>
							:	/* Not Found State */
								<div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center space-y-3">
									<div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
										!
									</div>
									<h3 className="text-lg font-semibold text-slate-800">
										No Reservation Found
									</h3>
									<p className="text-sm text-slate-500 max-w-sm mx-auto">
										We couldn't find any active reservation matching that ID or
										contact number. Please check your details and try again.
									</p>
								</div>
							}
						</div>
					)}
				</div>
			</div>
			<Footer />
		</>
	);
}
