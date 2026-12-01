import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import NotificationBell from "../../components/NotificationBell";
import NewRequestModal from "../../components/NewRequestModal";
import {
	Heart,
	Calendar,
	User,
	LogOut,
	Droplet,
	Award,
	Phone,
	MapPin,
	ShieldCheck,
	X,
	Edit3,
} from "lucide-react";
import {
	fetchDonorProfile,
	donorLogout,
	donorUpdateProfile,
	fetchDonorHistory,
} from "../../api/dashboardApi";
import AppLogo from "../../components/ui/AppLogo";
import Footer from "../../components/Footer";

export default function DonorDashboard() {
	const navigate = useNavigate();
	const location = useLocation();
	const queryClient = useQueryClient();

	// Modal state & form state
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isCampRegistrationModalOpen, setIsCampRegistrationModalOpen] =
		useState(false);
	const [formData, setFormData] = useState({
		fullName: "",
		email: "",
		phone: "",
		bloodGroup: "",
		age: "",
		gender: "",
		pinCode: "",
		address: "",
		city: "",
		state: "",
		country: "",
	});

	const justLoggedIn = location.state?.justLoggedIn;

	// 1. TanStack Query for fetching dashboard profile
	const {
		data: queryData,
		isLoading,
		refetch,
	} = useQuery({
		queryKey: ["donorData"],
		queryFn: () => fetchDonorProfile(),
		refetchOnMount: "always",
		staleTime: 0,
	});

	const { data: historyData, isLoading: isGettingHistory } = useQuery({
		queryKey: ["donorHistory"],
		queryFn: () => fetchDonorHistory(),
	});

	const historyList = historyData?.history || [];
	const successfulDonations = historyList.filter(
		(item) => item.status === "Donated",
	);
	const totalDonations = successfulDonations.length;
	const lastDonationDate =
		successfulDonations[0]?.donationDate ||
		successfulDonations[0]?.camp?.date ||
		queryData?.lastDonationDate;
	const donor = queryData?.donorProfile || queryData?.user || queryData;
	const donorStatus = donor?.status || "Pending";

	useEffect(() => {
		if (justLoggedIn) {
			toast.success("Welcome! Logged in successfully.");
			refetch();
			navigate(location.pathname, { replace: true, state: {} });
		}
	}, [justLoggedIn, refetch, navigate, location.pathname]);

	// 2. Mutation for updating donor profile
	const { mutateAsync: updateProfile, isPending: isUpdating } = useMutation({
		mutationFn: () => donorUpdateProfile(formData),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["donorData"] });
			queryClient.invalidateQueries({ queryKey: ["donorHistory"] });
			queryClient.invalidateQueries({ queryKey: ["donorStats"] });
			setIsModalOpen(false);
			refetch();
			toast.success("Profile updated successfully!");
		},
		onError: (error) => {
			const errorMsg =
				error?.response?.data?.message || "Failed to update profile";
			toast.error(errorMsg);
		},
	});

	// 3. Mutation for logging out donor profile
	const { mutateAsync: logoutProfile, isPending: isLoggingOut } = useMutation({
		mutationFn: () => donorLogout(),
		onSuccess: () => {
			navigate("/donor/login", { state: { justLoggedOut: true } });
		},
		onError: (error) => {
			const errorMsg =
				error?.response?.data?.message || "Failed to logout profile";
			toast.error(errorMsg);
		},
	});

	// Open modal and pre-fill inputs with current donor data
	const handleOpenModal = () => {
		if (donor) {
			setFormData({
				fullName: donor.fullName || "",
				email: donor.email || "",
				phone: donor.phone || "",
				bloodGroup: donor.bloodGroup || "",
				age: donor.age || "",
				gender: donor.gender || "",
				pinCode: donor.pinCode || "",
				address: donor.address || "",
				city: donor.city || "",
				state: donor.state || "",
				country: donor.country || "",
			});
		}
		setIsModalOpen(true);
	};

	const calculateCooldown = (dateString) => {
		if (!dateString) return { isInCooldown: false, daysRemaining: 0 };
		const diffTime = Date.now() - new Date(dateString).getTime();
		const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
		const isInCooldown = diffDays < 90;
		const daysRemaining = Math.max(0, 90 - diffDays);
		return { isInCooldown, daysRemaining };
	};

	const { isInCooldown, daysRemaining } = calculateCooldown(lastDonationDate);
	const isApproved = donorStatus === "Approved";
	const canScheduleDonation = isApproved && !isInCooldown;

	const renderDonationStatusBadge = () => {
		if (donorStatus === "Pending") {
			return (
				<span className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-500/20 text-amber-100 rounded-full border border-amber-400/30 backdrop-blur-sm">
					<span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
					<span>Approval Pending — Cannot Schedule</span>
				</span>
			);
		}

		if (donorStatus === "Rejected") {
			return (
				<span className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-rose-950/50 text-rose-100 rounded-full border border-rose-300/30 backdrop-blur-sm">
					<span className="h-2 w-2 rounded-full bg-rose-300"></span>
					<span>Application Rejected — Cannot Schedule</span>
				</span>
			);
		}

		if (isInCooldown) {
			return (
				<span className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-500/20 text-amber-100 rounded-full border border-amber-400/30 backdrop-blur-sm">
					<span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
					<span>You have to wait {daysRemaining} days to donate</span>
				</span>
			);
		}

		return (
			<span className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-500/20 text-emerald-100 rounded-full border border-emerald-400/30 backdrop-blur-sm">
				<span className="h-2 w-2 rounded-full bg-emerald-400"></span>
				<span>Ready to Donate</span>
			</span>
		);
	};

	const getScheduleButtonLabel = () => {
		if (donorStatus === "Pending") {
			return "Pending Approval — Scheduling Locked";
		}
		if (donorStatus === "Rejected") {
			return "Rejected — Scheduling Unavailable";
		}
		if (isInCooldown) {
			return `Cooldown Active (${daysRemaining} days left)`;
		}
		return "Schedule New Donation";
	};

	// Handle form input changes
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

	// Handle form submit
	const handleSubmitUpdate = async (e) => {
		e.preventDefault();
		await updateProfile();
	};

	// Handle logout action
	const handleLogout = async () => {
		try {
			const isConfirmed = window.confirm("Are you sure you want to log out?");
			if (isConfirmed) {
				await logoutProfile();
			}
		} catch (error) {
			console.error("Logout error:", error);
		}
	};

	if (isLoading || isLoggingOut) {
		return (
			<div className="min-h-screen bg-slate-50 flex items-center justify-center">
				<div className="flex items-center space-x-3 text-rose-600">
					<svg
						className="animate-spin h-6 w-6"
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
					<span className="font-medium text-slate-700">
						{isLoading ? "Loading your dashboard..." : "Logging Out"}
					</span>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50 text-slate-900 relative">
			{/* Top Navigation Bar */}
			<header className="bg-white border-b border-slate-200 sticky top-0 z-30">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
					<AppLogo />
					<div className="flex items-center space-x-4">
						<NotificationBell donorBloodGroup={donor?.bloodGroup} />
						<div className="h-6 w-px bg-slate-200"></div>
						<div className="flex items-center space-x-3">
							<div className="h-10 w-10 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center">
								{donor?.fullName?.charAt(0) || "D"}
							</div>
							<div className="hidden sm:block text-left">
								<p className="text-sm font-semibold text-slate-900">
									{donor?.fullName}
								</p>
								<p className="text-xs text-slate-500">
									Blood Group: {donor?.bloodGroup} • {donorStatus}
								</p>
							</div>
						</div>
						<button
							onClick={handleLogout}
							title="Logout"
							className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer">
							<LogOut className="h-5 w-5" />
						</button>
					</div>
				</div>
			</header>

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

			{/* Main Content Container */}
			<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
				{/* Welcome Banner */}
				<div className="bg-linear-to-r from-rose-600 to-rose-700 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
					<div className="space-y-2">
						<div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-rose-100">
							<ShieldCheck className="h-4 w-4 text-green-400" />
							<span>Donor Portal • Status: {donorStatus}</span>
						</div>
						<h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
							Welcome back, {donor?.fullName || "Donor"}! 🙏🏻
						</h1>
						<p className="text-rose-100 text-sm max-w-xl">
							Thank you for being a hero. Your contributions directly support
							emergency blood requests.
						</p>
					</div>

					<div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl items-center space-y-2 w-full md:w-auto">
						{/* Global Eligibility Status Badge */}
						<h2 className="text-sm font-semibold">Donation Status</h2>
						<div>{renderDonationStatusBadge()}</div>
					</div>
				</div>

				{/* Stats Grid */}
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
						<div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
							<Droplet className="h-8 w-8 fill-current" />
						</div>
						<div>
							<p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
								Blood Group
							</p>
							<p className="text-2xl font-bold text-slate-900">
								{donor?.bloodGroup || "N/A"}
							</p>
						</div>
					</div>

					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
						<div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
							<Award className="h-8 w-8" />
						</div>
						<div>
							<p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
								Total Donations
							</p>
							<p className="text-2xl font-bold text-slate-900">
								{totalDonations || 0} Time
								{totalDonations === 1 ? "" : "s"}
							</p>
						</div>
					</div>

					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
						<div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
							<MapPin className="h-8 w-8" />
						</div>
						<div>
							<p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
								City
							</p>
							<p className="text-2xl font-bold text-slate-900">
								{donor?.city || ""}
							</p>
						</div>
					</div>
				</div>

				{/* Quick Actions & Recent Activity */}
				{!isGettingHistory && (
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 min-w-0">
						<div className="lg:col-span-2 bg-white p-3 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 min-w-0">
							<div className="flex items-center justify-between">
								<h3 className="text-lg font-bold text-slate-900">
									Recent Donation History
								</h3>
								<span className="text-xs font-medium text-black bg-slate-100 px-2.5 py-1 rounded-full">
									Total Records: {historyList.length}
								</span>
							</div>

							{historyList.length === 0 ?
								<div className="text-center py-8 text-black text-sm">
									No donation history recorded yet. Your registered camps and
									donations will appear here.
								</div>
							:	<div className="w-full max-w-full overflow-x-auto rounded-xl border border-slate-100 pb-1">
									<table className="w-full table-fixed text-left border-collapse">
										<thead>
											<tr className="text-xs font-semibold text-black uppercase tracking-wider">
												<th className="pb-3 px-2 w-[50%] underline underline-offset-2">
													Camp / Event
												</th>

												<th className="pb-3 px-2 w-[23%] underline underline-offset-2">
													Date
												</th>

												<th className="pb-3 px-2 w-[27%] underline underline-offset-2">
													Donation Status
												</th>
											</tr>
										</thead>
										<tbody className="divide-y divide-slate-100 text-sm">
											{historyList.map((item) => {
												const campTitle = item.camp?.campName;
												const campLocation = item.camp?.venue;
												const organizerPhone =
													item.camp?.organizerContactNumber;
												const displayDate =
													item.camp?.date ?
														new Date(item.camp.date).toLocaleDateString(
															"en-IN",
															{
																day: "2-digit",
																month: "short",
																year: "numeric",
															},
														)
													:	"Pending";

												const statusStyles = {
													Donated:
														"bg-emerald-50 text-emerald-700 border-emerald-200",
													"Not Donated":
														"bg-slate-100 text-slate-600 border-slate-200",
													Rejected: "bg-rose-50 text-rose-700 border-rose-200",
													Cancelled:
														"bg-slate-100 text-slate-600 border-slate-200",
													Upcoming: "bg-blue-50 text-blue-700 border-blue-200",
													Ongoing:
														"bg-amber-50 text-amber-700 border-amber-200",
													Completed:
														"bg-emerald-50 text-emerald-700 border-emerald-200",
												};

												return (
													<tr
														key={item._id}
														className="hover:bg-slate-50/50 transition-colors">
														<td className="py-3 sm:py-4 px-2 min-w-45 sm:min-w-0">
															<p className="font-semibold text-slate-900 wrap-break-word">
																{campTitle}
															</p>

															<div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
																{campLocation && (
																	<span className="inline-flex items-center gap-1 min-w-0">
																		<MapPin className="h-3 w-3 shrink-0" />
																		<span className="wrap-break-word">
																			{campLocation}
																		</span>
																	</span>
																)}

																{item.camp?.status && (
																	<span
																		className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusStyles[item.camp.status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
																		{item.camp.status}
																	</span>
																)}
															</div>

															<p className="text-xs text-slate-500 mt-1">
																{organizerPhone ?
																	<a
																		href={`tel:${organizerPhone}`}
																		className="inline-flex items-center gap-1.5 text-rose-600 hover:text-rose-700 font-medium"
																		title="Call Organizer">
																		<Phone className="h-3.5 w-3.5 shrink-0" />
																		{organizerPhone}
																	</a>
																:	<span className="text-slate-400 text-xs">
																		N/A
																	</span>
																}
															</p>
														</td>

														<td className="py-3 sm:py-4 px-2 text-slate-600 text-xs sm:text-sm whitespace-normal wrap-break-word">
															{displayDate}
														</td>

														<td className="py-3 sm:py-4 px-2">
															<span
																className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-normal ${statusStyles[item.status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
																{item.status}
															</span>
														</td>
													</tr>
												);
											})}
										</tbody>
									</table>
								</div>
							}
						</div>

						<div className="space-y-6">
							<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
								<h3 className="text-lg font-bold text-slate-900">
									Quick Actions
								</h3>
								<div className="space-y-3">
									<button
										disabled={!canScheduleDonation}
										onClick={() => {
											if (!canScheduleDonation) return;
											setIsCampRegistrationModalOpen(true);
										}}
										className={`w-full py-3 px-4 font-medium rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 ${
											!canScheduleDonation ?
												"bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
											:	"bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
										}`}>
										<Calendar className="h-5 w-5" />
										<span>{getScheduleButtonLabel()}</span>
									</button>
									<button
										onClick={handleOpenModal}
										className="w-full py-3 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium rounded-xl border border-slate-300 transition-all flex items-center justify-center space-x-2 cursor-pointer">
										<Edit3 className="h-5 w-5 text-rose-600" />
										<span>Update Medical Profile</span>
									</button>
								</div>
							</div>

							<div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm space-y-3">
								<div className="flex items-center space-x-2 text-rose-400">
									<Heart className="h-5 w-5 fill-current" />
									<h4 className="font-bold">Emergency Need Near You</h4>
								</div>
								<p className="text-slate-300 text-sm">
									Your blood group is registered and ready to assist emergency
									requests in your area. Click on the bell icon and see the
									blood requests.
								</p>
							</div>
						</div>
					</div>
				)}
			</main>

			<NewRequestModal
				isOpen={isCampRegistrationModalOpen && canScheduleDonation}
				onClose={() => setIsCampRegistrationModalOpen(false)}
				onSubmitSuccess={() => {
					toast.success("Successfully registered for camp!");
					queryClient.invalidateQueries({ queryKey: ["donorHistory"] });
				}}
			/>

			{/* UPDATE PROFILE MODAL */}
			{isModalOpen && (
				<div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
					<div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6 relative my-auto max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
						{/* Sticky Header */}
						<div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-20">
							<div className="flex items-center space-x-3">
								<div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
									<User className="h-6 w-6" />
								</div>
								<h3 className="text-xl font-bold text-slate-900">
									Update Profile
								</h3>
							</div>
							<button
								onClick={() => setIsModalOpen(false)}
								className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer">
								<X className="h-5 w-5" />
							</button>
						</div>

						<form
							className="space-y-6"
							onSubmit={handleSubmitUpdate}>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Full Name
									</label>
									<input
										type="text"
										name="fullName"
										value={formData.fullName}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Email Address
									</label>
									<input
										type="email"
										name="email"
										value={formData.email}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Phone Number (10 digits)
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
												phone: onlyDigits,
											}));
										}}
										pattern="\d{10}"
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Blood Group
									</label>
									<select
										name="bloodGroup"
										value={formData.bloodGroup}
										onChange={handleChange}
										required
										disabled={isUpdating}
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
										Age
									</label>
									<input
										type="number"
										name="age"
										value={formData.age}
										onChange={handleChange}
										required
										min={18}
										max={65}
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Gender
									</label>
									<select
										name="gender"
										value={formData.gender}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50">
										<option value="">Select Gender</option>
										<option value="Male">Male</option>
										<option value="Female">Female</option>
										<option value="Other">Other</option>
									</select>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Pin Code
									</label>
									<input
										type="number"
										name="pinCode"
										value={formData.pinCode}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Street Address
									</label>
									<input
										type="text"
										name="address"
										value={formData.address}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										City
									</label>
									<input
										type="text"
										name="city"
										value={formData.city}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										State
									</label>
									<input
										type="text"
										name="state"
										value={formData.state}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
								<div>
									<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
										Country
									</label>
									<input
										type="text"
										name="country"
										value={formData.country}
										onChange={handleChange}
										required
										disabled={isUpdating}
										className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
							</div>

							{/* Sticky Footer Actions */}
							<div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 sticky bottom-0 bg-white pb-2 z-20">
								<button
									type="button"
									onClick={() => setIsModalOpen(false)}
									className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition-all cursor-pointer">
									Cancel
								</button>
								<button
									type="submit"
									disabled={isUpdating}
									className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium transition-all shadow-sm flex items-center space-x-2 disabled:opacity-50 cursor-pointer">
									{isUpdating ?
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
									{isUpdating ? "Saving..." : "Save Changes"}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			<Footer />
		</div>
	);
}
