import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import {
	Heart,
	Calendar,
	Clock,
	User,
	LogOut,
	Droplet,
	Award,
	CheckCircle2,
	MapPin,
	Bell,
	ShieldCheck,
	X,
	Edit3,
} from "lucide-react";
import {
	fetchDonorProfile,
	donorLogout,
	donorUpdateProfile,
} from "../../api/dashboardApi";
import Footer from "../../components/Footer";

export default function DonorDashboard() {
	const navigate = useNavigate();
	const location = useLocation();
	const queryClient = useQueryClient();

	// Modal state & form state
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [formData, setFormData] = useState({
		fullName: "",
		bloodGroup: "",
		phone: "",
		city: "",
	});

	// 1. Check if data was passed via navigate state (fresh registration/login)
	const passedDonorData =
		location.state?.response?.donorProfile ||
		location.state?.response?.user ||
		location.state?.response;
	const justLoggedIn = location.state?.justLoggedIn;
	// 2. TanStack Query for fetching dashboard profile
	const {
		data: queryData,
		isLoading,
		refetch,
	} = useQuery({
		queryKey: ["donorData"],
		queryFn: () => fetchDonorProfile(),
		initialData:
			passedDonorData ? { donorProfile: passedDonorData } : undefined,
		staleTime: 1000 * 60 * 5,
	});

	const donor = queryData?.donorProfile || queryData?.user || queryData;
	useEffect(() => {
		if (justLoggedIn) {
			toast.success("Welcome! Logged in successfully.");
			// Clear location state using React Router replace so it doesn't persist on F5 refresh
			navigate(location.pathname, { replace: true, state: {} });
		}
	}, [justLoggedIn]);

	// 3. Mutation for updating donor profile
	const { mutateAsync: updateProfile, isPending: isUpdating } = useMutation({
		mutationFn: () => donorUpdateProfile(formData),
		onSuccess: () => {
			queryClient.invalidateQueries(["donorData"]);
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
	// 4. Mutation for logging out donor profile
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
				bloodGroup: donor.bloodGroup || "",
				phone: donor.phone || "",
				city: donor.city || "",
			});
		}
		setIsModalOpen(true);
	};

	// Handle form input changes
	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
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
					<div className="flex items-center space-x-3">
						<div className="bg-rose-50 p-2 rounded-xl text-rose-600">
							<Droplet className="h-6 w-6 fill-current" />
						</div>
						<span className="text-xl font-bold tracking-tight text-slate-900">
							Lifeline <span className="text-rose-600">Exchange</span>
						</span>
					</div>

					<div className="flex items-center space-x-4">
						<button className="p-2 text-slate-400 hover:text-slate-600 relative rounded-full hover:bg-slate-100 transition-colors">
							<Bell className="h-5 w-5" />
							<span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-600 rounded-full"></span>
						</button>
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
									Blood Group: {donor?.bloodGroup}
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
							<ShieldCheck className="h-4 w-4" />
							<span>Verified Donor Portal</span>
						</div>
						<h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
							Welcome back, {donor?.fullName || "Donor"}! 👋
						</h1>
						<p className="text-rose-100 text-sm max-w-xl">
							Thank you for being a hero. Your contributions directly support
							emergency blood requests across Kolkata.
						</p>
					</div>

					<div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl flex items-center space-x-4 w-full md:w-auto">
						<div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300">
							<CheckCircle2 className="h-6 w-6" />
						</div>
						<div>
							<p className="text-xs text-rose-200 uppercase tracking-wider font-medium">
								Donation Status
							</p>
							<p className="text-base font-bold">Ready to Donate 🟢</p>
						</div>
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
								{donor?.totalDonations || 0} Times
							</p>
						</div>
					</div>

					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
						<div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
							<Heart className="h-8 w-8 fill-current text-rose-600" />
						</div>
						<div>
							<p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
								City
							</p>
							<p className="text-2xl font-bold text-slate-900">
								{donor?.city || "Kolkata"}
							</p>
						</div>
					</div>
				</div>

				{/* Quick Actions & Recent Activity */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					<div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
						<div className="flex items-center justify-between">
							<h3 className="text-lg font-bold text-slate-900">
								Recent Donation History
							</h3>
							<button className="text-sm font-medium text-rose-600 hover:text-rose-700">
								View All
							</button>
						</div>
						<div className="text-center py-8 text-slate-500 text-sm">
							No donation history recorded yet. Your scheduled donations will
							appear here.
						</div>
					</div>

					<div className="space-y-6">
						<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
							<h3 className="text-lg font-bold text-slate-900">
								Quick Actions
							</h3>
							<div className="space-y-3">
								<button className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer">
									<Calendar className="h-5 w-5" />
									<span>Schedule New Donation</span>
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
								requests in your area.
							</p>
						</div>
					</div>
				</div>
			</main>

			{/* UPDATE PROFILE MODAL */}
			{isModalOpen && (
				<div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
					<div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6 relative animate-in fade-in zoom-in duration-200">
						<div className="flex items-center justify-between border-b border-slate-100 pb-4">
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
							onSubmit={handleSubmitUpdate}
							className="space-y-4">
							<div>
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-1">
									Full Name
								</label>
								<input
									type="text"
									name="fullName"
									value={formData.fullName}
									onChange={handleChange}
									required
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
								/>
							</div>

							<div>
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-1">
									Blood Group
								</label>
								<select
									name="bloodGroup"
									value={formData.bloodGroup}
									onChange={handleChange}
									required
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500">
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
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-1">
									Phone Number
								</label>
								<input
									type="text"
									name="phone"
									value={formData.phone}
									onChange={(e) => {
										const onlyDigits = e.target.value.replace(/\D/g, "");
										setFormData({ ...formData, phone: onlyDigits });
									}}
									maxLength={10}
									required
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
								/>
							</div>

							<div>
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-1">
									City
								</label>
								<input
									type="text"
									name="city"
									value={formData.city}
									onChange={handleChange}
									required
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
								/>
							</div>

							<div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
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
