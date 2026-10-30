import { useState, useEffect } from "react";
import { SyncLoader, ScaleLoader } from "react-spinners";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { fetchAllBloodBanks } from "../api/bloodBankApi.js";
import { bookBloodReservation } from "../api/bloodReservationApi.js";
import { prescriptionUpload } from "../api/prescriptionUploadApi.js";
import Header from "../components/Header";
import Footer from "../components/Footer";

const EmergencyBooking = () => {
	const { data: bloodBanks, refetch } = useQuery({
		queryKey: ["allBloodBanks"],
		queryFn: fetchAllBloodBanks,
	});

	// 1. Existing Reservation Mutation
	const {
		mutateAsync: bloodPreservation,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: bookBloodReservation,
		onSuccess: () => {
			refetch();
			toast.success("Blood Reservation is Successful", {
				position: "top-right",
				autoClose: 5000,
				hideProgressBar: false,
				closeOnClick: true,
				pauseOnHover: true,
				draggable: true,
				progress: undefined,
				theme: "light",
				transition: Bounce,
			});
		},
	});

	// 2. New Prescription Upload Mutation (Separated to prevent naming collision)
	const { mutate: uploadPrescription, isPending: uploadingPrescription } =
		useMutation({
			mutationFn: prescriptionUpload,
			onSuccess: (response) => {
				// Adjust based on your API response structure (e.g. response.data.url or response.url)
				const url = response.data?.url || response.url;
				setDoctorPrescriptionUrl(url);
				toast.success("Prescription uploaded successfully!", {
					position: "top-right",
					autoClose: 3000,
					theme: "light",
					transition: Bounce,
				});
			},
			onError: (err) => {
				console.error("Prescription upload error:", err);
				toast.error("Failed to upload prescription to cloud.", {
					position: "top-right",
					autoClose: 4000,
					theme: "light",
					transition: Bounce,
				});
			},
		});

	// 1. Calculate max unit limit safely
	const maxUnit = (bBankId, bGroup) => {
		const selectedBloodBank = bloodBanks?.find((bank) => bank._id === bBankId);
		return selectedBloodBank && selectedBloodBank.inventory && bGroup ?
				selectedBloodBank.inventory[bGroup]
			:	0;
	};

	const [patientName, setPatientName] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).patientName
			:	"";
	});
	const [hospitalName, setHospitalName] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).hospitalName
			:	"";
	});
	const [bloodBankId, setBloodBankId] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).bloodBankId
			:	"";
	});

	const [bloodGroupRequired, setBloodGroupRequired] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).bloodGroupRequired
			:	"";
	});
	const maxAvailableUnit = maxUnit(bloodBankId, bloodGroupRequired);
	const [unitsNeeded, setUnitsNeeded] = useState(() => {
		const savedData = localStorage.getItem("savedData");
		const units = savedData ? Number(JSON.parse(savedData).unitsNeeded) : 1;
		return units;
	});
	useEffect(() => {
		if (maxAvailableUnit > 0 && unitsNeeded > maxAvailableUnit) {
			setUnitsNeeded(maxAvailableUnit);
		}
	}, [maxAvailableUnit]);
	const [doctorPrescriptionUrl, setDoctorPrescriptionUrl] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).doctorPrescriptionUrl
			:	"";
	});
	const [contactNumber, setContactNumber] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).contactNumber
			:	"";
	});
	const [contactEmail, setContactEmail] = useState(() => {
		return localStorage.getItem("savedData") ?
				JSON.parse(localStorage.getItem("savedData")).contactEmail
			:	"";
	});
	const [searchBox, setSearchBox] = useState("");
	const [clientError, setClientError] = useState("");
	const [saveProcess, setSaveProcess] = useState(false);
	const [prescriptionFile, setPrescriptionFile] = useState(null);
	const navigate = useNavigate();

	// 2. Real-time client-side search filtering
	const displayedBloodBanks = bloodBanks?.filter((bank) =>
		bank.name.toLowerCase().includes(searchBox.toLowerCase()),
	);

	const handlePrescriptionChange = (e) => {
		const file = e.target.files[0];
		if (!file) return;

		setPrescriptionFile(file);
		const formData = new FormData();
		formData.append("prescription", file);

		// Trigger the dedicated prescription upload mutation
		uploadPrescription(formData);
	};

	const handleSaveProcess = () => {
		try {
			setSaveProcess(true);
			const formData = {
				patientName,
				hospitalName,
				bloodBankId,
				bloodGroupRequired,
				unitsNeeded,
				doctorPrescriptionUrl,
				contactNumber,
				contactEmail,
			};
			const formDataToString = JSON.stringify(formData);
			localStorage.setItem("savedData", formDataToString);
			toast.success("Process Saved Successfully", {
				position: "top-right",
				autoClose: 5000,
				hideProgressBar: false,
				closeOnClick: true,
				pauseOnHover: true,
				draggable: true,
				progress: undefined,
				theme: "light",
				transition: Bounce,
			});
			setSaveProcess(false);
		} catch (err) {
			toast.error(err.message, {
				position: "top-right",
				autoClose: 5000,
				hideProgressBar: false,
				closeOnClick: true,
				pauseOnHover: true,
				draggable: true,
				theme: "light",
				transition: Bounce,
			});
		}
	};

	const handleSubmit = async (e) => {
		try {
			e.preventDefault();
			if (
				patientName &&
				hospitalName &&
				bloodBankId &&
				bloodGroupRequired &&
				unitsNeeded &&
				doctorPrescriptionUrl &&
				contactNumber.length === 10
			) {
				const formData = {
					patientName,
					hospitalName,
					bloodBankId,
					bloodGroupRequired,
					unitsNeeded,
					doctorPrescriptionUrl,
					contactNumber,
					contactEmail,
				};
				const response = await bloodPreservation(formData);
				const savedReservation = response.data?.reservation || response;
				// Reset form
				setPatientName("");
				setHospitalName("");
				setBloodBankId("");
				setBloodGroupRequired("");
				setUnitsNeeded(1);
				setDoctorPrescriptionUrl("");
				setContactNumber("");
				setContactEmail("");
				localStorage.removeItem("savedData");
				navigate("/receipt", {
					state: { reservation: savedReservation },
				});
			} else {
				setClientError("Please provide correct details");
			}
		} catch (err) {
			const errorMessage =
				err?.response?.data?.message || err.message || "Something went wrong";
			setClientError(errorMessage);
			toast.error(errorMessage, {
				position: "top-right",
				autoClose: 5000,
				hideProgressBar: false,
				closeOnClick: true,
				pauseOnHover: true,
				draggable: true,
				theme: "light",
				transition: Bounce,
			});
		}
	};

	const getLocation = (mapLink) => {
		if (!mapLink) {
			toast.warn("Map link not available for this blood bank.");
			return;
		}
		window.open(mapLink, "_blank", "noopener,noreferrer");
	};

	return (
		<div className="min-h-screen bg-white flex flex-col font-sans selection:bg-red-600 selection:text-white">
			<Header />
			<ToastContainer
				position="top-right"
				autoClose={5000}
				hideProgressBar={false}
				newestOnTop={false}
				closeOnClick
				rtl={false}
				pauseOnFocusLoss
				draggable
				pauseOnHover
				theme="light"
				transition={Bounce}
			/>
			<div className="flex xl:flex-row flex-col gap-x-4 gap-y-4 ml-4 mr-4 mt-4 mb-4">
				{/* Form Section */}
				<div className="grow w-full max-w-xl content-center mx-auto mt-10 sm:mb-10">
					<h1 className="mb-2 text-2xl font-bold tracking-tight text-heading text-center">
						Reserve an Emergency Booking For Your Loved Ones
					</h1>
					<h6 className="mb-2 font-semibold tracking-tight text-center text-red-600">
						* Marked Fields are Mandatory. You can check the availability of
						inventories of Blood Banks from the list.
					</h6>
					{isError && (
						<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
							⚠️{" "}
							{clientError ||
								error?.response?.data?.message ||
								error?.message ||
								"Something went wrong. Please try again."}
						</div>
					)}

					<form
						onSubmit={handleSubmit}
						className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
						{/* Patient Name */}
						<div className="mb-4">
							<label
								className="block text-gray-700 text-sm font-bold mb-2"
								htmlFor="patientName">
								Patient Name <span className="text-red-700">*</span>
							</label>
							<input
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								id="patientName"
								type="text"
								placeholder="Enter Patient Name"
								disabled={isPending}
								onChange={(e) => setPatientName(e.target.value)}
								value={patientName}
								required
							/>
						</div>

						{/* Hospital Name */}
						<div className="mb-4">
							<label
								className="block text-gray-700 text-sm font-bold mb-2"
								htmlFor="hospitalName">
								Hospital Name <span className="text-red-700">*</span>
							</label>
							<input
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								id="hospitalName"
								type="text"
								placeholder="Enter Hospital Name"
								disabled={isPending}
								onChange={(e) => setHospitalName(e.target.value)}
								value={hospitalName}
								required
							/>
						</div>

						{/* Blood Bank Dropdown */}
						<div className="mb-4">
							<label
								className="block text-gray-700 text-sm font-bold mb-2"
								htmlFor="bloodBankId">
								Choose Blood Bank <span className="text-red-700">*</span>
							</label>
							<select
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white"
								id="bloodBankId"
								disabled={isPending}
								onChange={(e) => setBloodBankId(e.target.value)}
								value={bloodBankId}
								required>
								<option value="">-- Choose a Blood Bank --</option>
								{bloodBanks?.map((bloodBank) => (
									<option
										key={bloodBank._id}
										value={bloodBank._id}>
										{bloodBank.name}
									</option>
								))}
							</select>
						</div>

						{/* Blood Group Required */}
						<div className="mb-4">
							<label className="block text-gray-700 text-sm font-bold mb-2">
								Blood Group Required <span className="text-red-700">*</span>
							</label>
							<div className="flex flex-wrap gap-x-4 gap-y-2">
								{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
									(group) => (
										<div
											key={group}
											className="flex items-center gap-1">
											<input
												type="radio"
												className="radio radio-inset"
												id={group}
												name="bloodGroupRequired"
												value={group}
												disabled={isPending}
												checked={bloodGroupRequired === group}
												onChange={(e) => setBloodGroupRequired(e.target.value)}
											/>
											<label
												className="label-text text-base cursor-pointer"
												htmlFor={group}>
												{group}
											</label>
										</div>
									),
								)}
							</div>
						</div>

						{/* Units Needed */}
						<div className="mb-4">
							<label
								className="block text-gray-700 text-sm font-bold mb-2"
								htmlFor="unitsNeeded">
								Input Required Unit <span className="text-red-700">*</span>
							</label>
							<input
								type="number"
								id="unitsNeeded"
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								placeholder="Enter Required Unit"
								min={1}
								max={maxAvailableUnit}
								value={unitsNeeded}
								disabled={!bloodGroupRequired || maxAvailableUnit === 0}
								onChange={(e) => setUnitsNeeded(Number(e.target.value))}
								required
							/>
							{bloodGroupRequired && maxAvailableUnit === 0 && (
								<p className="text-red-500 text-xs italic mt-1">
									⚠️ This blood group is currently out of stock at this blood
									bank.
								</p>
							)}
						</div>

						{/* Prescription Upload */}
						<div className="mb-4">
							<label className="block text-gray-700 text-sm font-bold mb-2">
								Doctor's Prescription / Medical Document{" "}
								<span className="text-red-500">*</span>
							</label>
							<input
								type="file"
								accept="image/*,.pdf"
								onChange={handlePrescriptionChange}
								disabled={uploadingPrescription}
								className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
							/>
							{uploadingPrescription && (
								<p className="text-xs text-amber-600 mt-1">
									Uploading prescription to secure storage...
								</p>
							)}
							{doctorPrescriptionUrl && !uploadingPrescription && (
								<p className="text-xs text-green-600 font-medium mt-1">
									✓ Prescription uploaded successfully!
								</p>
							)}
						</div>

						{/* Contact Number */}
						<div className="mb-4">
							<label
								className="block text-gray-700 text-sm font-bold mb-2"
								htmlFor="contactNumber">
								Contact Number <span className="text-red-700">*</span>
							</label>
							<input
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								id="contactNumber"
								type="tel"
								maxLength={10}
								minLength={10}
								disabled={isPending}
								placeholder="Enter Contact Number"
								value={contactNumber}
								onChange={(e) => {
									const onlyDigits = e.target.value.replace(/\D/g, "");
									setContactNumber(onlyDigits);
								}}
								required
							/>
						</div>

						{/* Contact Email */}
						<div className="mb-4">
							<label
								className="block text-gray-700 text-sm font-bold mb-2"
								htmlFor="contactEmail">
								Email <span className="text-red-700">*</span>
							</label>
							<input
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								id="contactEmail"
								type="email"
								disabled={isPending}
								placeholder="Enter Contact Email"
								value={contactEmail}
								onChange={(e) => setContactEmail(e.target.value)}
								required
							/>
						</div>

						{/* Submit Buttons */}
						<div className="flex items-center justify-between">
							<button
								className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline w-full cursor-pointer flex justify-center items-center"
								type="submit"
								disabled={isPending || uploadingPrescription}>
								{isPending ?
									<SyncLoader
										color="white"
										size={8}
									/>
								:	"Book"}
							</button>
							<button
								className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline w-full ml-2 cursor-pointer flex justify-center items-center"
								type="button"
								onClick={handleSaveProcess}
								disabled={isPending}>
								{saveProcess ?
									<ScaleLoader
										color="white"
										height={15}
									/>
								:	"Save Process"}
							</button>
						</div>
					</form>
				</div>

				{/* Blood Bank List Table Section */}
				<div className="grow w-full max-w-5xl mx-auto mt-10 mb-10 px-3 sm:px-6">
					<h1 className="mb-5 text-2xl font-bold text-center text-gray-900">
						List of Blood Banks
					</h1>

					{/* Search Field */}
					<div className="max-w-md mx-auto mb-4">
						<div className="relative">
							<div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
								<svg
									className="w-5 h-5 text-gray-500"
									fill="none"
									viewBox="0 0 24 24">
									<path
										stroke="currentColor"
										strokeLinecap="round"
										strokeWidth="2"
										d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
									/>
								</svg>
							</div>
							<input
								type="search"
								id="search"
								className="block w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 shadow-sm placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-red-200"
								placeholder="Search for Blood Bank by Name..."
								onChange={(e) => setSearchBox(e.target.value)}
								value={searchBox}
							/>
						</div>
						<h6 className="mb-2 mt-2 font-semibold tracking-tight text-center text-red-600">
							Scroll for more blood banks.
						</h6>
					</div>

					<div
						className={`scrollbar-gutter-stable w-full h-200 ${searchBox && "h-auto"} overflow-y-scroll scrollbar overflow-x-auto rounded-lg border border-slate-200 shadow-sm bg-white`}>
						<table className="w-full text-left text-xs sm:text-sm border-collapse">
							<thead className="bg-slate-50 sticky top-0 text-slate-900 border-b border-slate-200">
								<tr>
									<th className="px-3 py-3 font-semibold text-center">
										Name & Location
									</th>
									<th className="hidden sm:table-cell px-3 py-3 font-semibold text-center">
										City / State
									</th>
									<th className="hidden md:table-cell px-3 py-3 font-semibold text-center">
										Contact
									</th>
									<th className="px-3 py-3 font-semibold text-center">
										Inventory Stock
									</th>
									<th className="px-3 py-3 font-semibold text-center">
										Location
									</th>
								</tr>
							</thead>

							<tbody className="divide-y divide-slate-200 text-gray-700">
								{!bloodBanks ?
									<tr>
										<td
											colSpan="5"
											className="text-center py-6 text-gray-500">
											Loading blood banks...
										</td>
									</tr>
								: displayedBloodBanks && displayedBloodBanks.length > 0 ?
									displayedBloodBanks.map((bloodBank) => (
										<tr
											key={bloodBank._id}
											className="hover:bg-slate-50 align-top">
											<td className="px-3 py-4">
												<div className="font-semibold text-gray-900">
													{bloodBank.name}
												</div>
												<div className="text-xs text-slate-500 mt-0.5">
													{bloodBank.address}
												</div>
												<div className="text-xs text-slate-400 mt-1 sm:hidden">
													📞 {bloodBank.contactNumber} | {bloodBank.city}
												</div>
											</td>

											<td className="hidden sm:table-cell px-3 py-4">
												<div>{bloodBank.city}</div>
												<div className="text-xs text-slate-500">
													{bloodBank.state}
												</div>
											</td>

											<td className="hidden md:table-cell px-3 py-4 font-mono text-xs">
												{bloodBank.contactNumber}
											</td>

											<td className="px-3 py-4">
												<div className="grid grid-cols-4 gap-1 min-w-36 max-w-xs">
													{Object.entries(bloodBank.inventory).map(
														([bloodGroup, units]) => (
															<div
																key={bloodGroup}
																className={`text-[10px] p-1 rounded text-center font-medium ${
																	units > 0 ?
																		"bg-red-50 text-red-700 border border-red-200"
																	:	"bg-gray-100 text-gray-400"
																}`}>
																<div>{bloodGroup}</div>
																<div className="font-bold">
																	{units} {units > 1 ? "units" : "unit"}
																</div>
															</div>
														),
													)}
												</div>
											</td>
											<td className=" px-3 py-4 font-mono text-xs">
												<button
													type="button"
													onClick={() => getLocation(bloodBank.mapLocation)}
													className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline w-full cursor-pointer">
													🖈 View on Map
												</button>
											</td>
										</tr>
									))
								:	<tr>
										<td
											colSpan="5"
											className="text-center py-6 text-gray-500">
											No Blood Bank Found.
										</td>
									</tr>
								}
							</tbody>
						</table>
					</div>
				</div>
			</div>
			<Footer />
		</div>
	);
};

export default EmergencyBooking;
