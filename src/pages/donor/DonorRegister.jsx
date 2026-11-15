import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import Header from "../../components/Header.jsx";
import Footer from "../../components/Footer.jsx";
import { donorRegister } from "../../api/loginRegisterApi.js";

export default function DonorRegister() {
	const navigate = useNavigate();
	const [formData, setFormData] = useState(() => {
		return localStorage.getItem("donorFormData") ?
				JSON.parse(localStorage.getItem("donorFormData"))
			:	{
					fullName: "",
					email: "",
					phone: "",
					password: "",
					bloodGroup: "",
					age: "",
					gender: "",
					address: "",
					city: "",
					state: "",
					country: "",
					pinCode: "",
					lastDonationDate: "",
				};
	});
	const [isSaving, setIsSaving] = useState(false); // State to track the saving process
	const [showPassword, setShowPassword] = useState(false);
	const {
		mutateAsync: registerDonor,
		isPending: isRegistering,
		isError,
		error,
	} = useMutation({
		mutationFn: (formData) => donorRegister(formData),
		onSuccess: (data) => {
			localStorage.removeItem("donorFormData");
			// Navigate cleanly on separate lines
			navigate("/donor/dashboard", {
				state: { response: data, justLoggedIn: true },
			});
		},
		onError: (error) => {
			// Pull the specific error message from the backend if it exists
			const errorMsg =
				error?.response?.data?.message || "Failed to Register Donor";

			toast.error(errorMsg, {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
			console.error("Error registering donor:", error);
		},
	});

	const handleChange = (e) => {
		const { name, value } = e.target;

		if (name === "age") {
			if (value === "" || value.length <= 2) {
				setFormData({
					...formData,
					[name]: value,
				});
			}
		} else {
			setFormData({
				...formData,
				[name]: value,
			});
		}
	};
	const handleSaveProcess = () => {
		try {
			setIsSaving(true);
			const data = JSON.stringify(formData);
			localStorage.setItem("donorFormData", data);
			toast.success("Data Saved Successfully", {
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
		} catch (error) {
			toast.error("Failed to Save Data", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
			console.error("Error saving donor data:", error);
		} finally {
			setIsSaving(false);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			const submissionPayload = {
				...formData,
				// If lastDonationDate has a value, convert it to an ISO string; otherwise, send null
				lastDonationDate:
					formData.lastDonationDate ?
						new Date(formData.lastDonationDate).toISOString()
					:	null,
			};

			await registerDonor(submissionPayload);
		} catch (error) {
			console.error(error);
		}
	};

	return (
		<>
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
			<div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
				<div className="max-w-2xl mx-auto space-y-8">
					<div className="text-center space-y-2">
						<h2 className="text-3xl font-bold tracking-tight text-slate-900">
							Donor Registration
						</h2>
						<p className="text-sm text-red-600">
							* Marked Fields are Mandatory
						</p>
					</div>

					<div className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-2xl sm:px-10">
						<form
							className="space-y-6"
							onSubmit={handleSubmit}>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
								{isError && (
									<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
										⚠️{" "}
										{error?.response?.data?.message ||
											error?.message ||
											"Something went wrong. Please try again."}
									</div>
								)}
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Full Name <span className="text-red-700">*</span>
									</label>
									<input
										type="text"
										name="fullName"
										value={formData.fullName}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Email Address <span className="text-red-700">*</span>
									</label>
									<input
										type="email"
										name="email"
										value={formData.email}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Phone Number (10 digits){" "}
										<span className="text-red-700">*</span>
									</label>
									<input
										type="tel"
										name="phone"
										maxLength={10}
										minLength={10}
										value={formData.phone}
										onChange={(e) => {
											const onlyDigits = e.target.value.replace(/\D/g, "");
											setFormData((prev) => ({
												...prev,
												phone: onlyDigits, // Updates only this specific field in the object
											}));
										}}
										pattern="\d{10}"
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Password (min 6 chars){" "}
										<span className="text-red-700">*</span>
									</label>
									<div className="relative">
										<input
											type={showPassword ? "text" : "password"}
											name="password"
											value={formData.password}
											onChange={handleChange}
											minLength={6}
											required
											disabled={isRegistering}
											className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
										<button
											type="button"
											onClick={() => setShowPassword(!showPassword)}
											className="absolute inset-y-0 right-0 pr-3 flex items-center">
											{showPassword ?
												<Eye className="h-5 w-5 " />
											:	<EyeOff className="h-5 w-5 " />}
										</button>
									</div>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Blood Group <span className="text-red-700">*</span>
									</label>
									<select
										name="bloodGroup"
										value={formData.bloodGroup}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50">
										<option value="">Select Blood Group</option>
										<option value="A+">A+</option>
										<option value="A-">A-</option>
										<option value="B+">B+</option>
										<option value="B-">B-</option>
										<option value="AB+">AB+</option>
										<option value="AB-">AB-</option>
										<option value="O+">O+</option>
										<option value="O-">O-</option>
									</select>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Age <span className="text-red-700">*</span>
									</label>
									<input
										type="number"
										name="age"
										value={formData.age}
										onChange={handleChange}
										required
										min={18}
										max={65}
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Gender <span className="text-red-700">*</span>
									</label>
									<select
										name="gender"
										value={formData.gender}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50">
										<option value="">Select Gender</option>
										<option value="Male">Male</option>
										<option value="Female">Female</option>
										<option value="Other">Other</option>
									</select>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Pin Code <span className="text-red-700">*</span>
									</label>
									<input
										type="number"
										name="pinCode"
										value={formData.pinCode}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
							</div>

							<div>
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
									Street Address <span className="text-red-700">*</span>
								</label>
								<input
									type="text"
									name="address"
									value={formData.address}
									onChange={handleChange}
									required
									disabled={isRegistering}
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
								/>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										City <span className="text-red-700">*</span>
									</label>
									<input
										type="text"
										name="city"
										value={formData.city}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										State <span className="text-red-700">*</span>
									</label>
									<input
										type="text"
										name="state"
										value={formData.state}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Country <span className="text-red-700">*</span>
									</label>
									<input
										type="text"
										name="country"
										value={formData.country}
										onChange={handleChange}
										required
										disabled={isRegistering}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
							</div>

							<div>
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
									Last Donation Date (Optional)
								</label>
								<input
									type="date"
									name="lastDonationDate"
									value={formData.lastDonationDate || ""}
									onChange={handleChange}
									disabled={isRegistering}
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
								/>
							</div>
							<button
								type="button"
								onClick={handleSaveProcess}
								disabled={isSaving}
								className="cursor-pointer w-full py-3 px-4 border border-transparent rounded-xl shadow-sm text-white font-medium bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 flex items-center justify-center">
								{isSaving ?
									<svg
										className="animate-spin h-5 w-5 text-white mr-2"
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
								:	null}
								{isSaving ? "Saving..." : "Save Process"}
							</button>
							<button
								type="submit"
								disabled={isRegistering}
								className="cursor-pointer w-full py-3 px-4 border border-transparent rounded-xl shadow-sm text-white font-medium bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 transition-all disabled:opacity-50 flex items-center justify-center">
								{isRegistering ?
									<svg
										className="animate-spin h-5 w-5 text-white mr-2"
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
								:	null}
								{isRegistering ? "Registering..." : "Register as Donor"}
							</button>
						</form>

						<div className="mt-6 text-center">
							<p className="text-sm text-slate-600">
								Already have an account?{" "}
								<Link
									to="/donor/login"
									className="font-medium text-rose-600 hover:text-rose-500 underline underline-offset-4">
									Sign in here
								</Link>
							</p>
						</div>
					</div>
				</div>
			</div>
			<Footer />
		</>
	);
}
