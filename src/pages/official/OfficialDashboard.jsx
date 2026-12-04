import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import {
	LayoutDashboard,
	Building2,
	Users,
	ShieldCheck,
	LogOut,
	CalendarDays,
	UserCheck,
	BookmarkCheck,
	UserCircle,
	Lock,
} from "lucide-react";
import AppLogo from "../../components/ui/AppLogo";
import Footer from "../../components/Footer";
import DashboardOverview from "../../components/officialDashboardComponents/DashboardOverview";
import BloodBanksTab from "../../components/officialDashboardComponents/BloodBanksTab";
import CampsEventsTab from "../../components/officialDashboardComponents/CampsEventsTab";
import DonorDirectoryTab from "../../components/officialDashboardComponents/DonorDirectoryTab";
import OfficialDirectoryTab from "../../components/officialDashboardComponents/OfficialDirectoryTab";
import CampRegistrationsTab from "../../components/officialDashboardComponents/CampRegistrationsTab";
import BloodReservationsTab from "../../components/officialDashboardComponents/BloodReservationsTab";
import OfficialProfileTab from "../../components/officialDashboardComponents/OfficialProfileTab";
import { officialLogout } from "../../api/officialApi";
import { fetchOfficialProfile } from "../../api/dashboardApi";

export default function OfficialDashboard() {
	const [activeTab, setActiveTab] = useState("overview");
	const navigate = useNavigate();
	const location = useLocation();
	const queryClient = useQueryClient();

	const stateOfficial =
		location.state?.officialProfile ||
		location.state?.official ||
		location.state?.user ||
		null;

	useEffect(() => {
		if (location.state?.justLoggedIn) {
			toast.success("Logged in successfully");
			navigate(location.pathname, {
				replace: true,
				state: stateOfficial ? { officialProfile: stateOfficial } : null,
			});
		}
	}, [location.state, location.pathname, navigate, stateOfficial]);

	const { data: sessionData } = useQuery({
		queryKey: ["currentOfficial"],
		queryFn: fetchOfficialProfile,
		initialData: stateOfficial ? { official: stateOfficial } : undefined,
		retry: false,
	});

	const currentOfficial =
		sessionData?.official || sessionData?.user || stateOfficial || null;

	const role = currentOfficial?.role || "";
	const isAdmin = role.toLowerCase() === "admin";

	const { mutate: handleLogout, isPending: isLoggingOut } = useMutation({
		mutationFn: officialLogout,
		onSuccess: () => {
			queryClient.clear();
			navigate("/official/login", {
				state: { justLoggedOut: true },
				replace: true,
			});
		},
		onError: (err) => {
			const message =
				err?.response?.data?.message || "Failed to log out. Please try again.";
			toast.error(message);
		},
	});

	const handleProfileUpdated = (updatedOfficial) => {
		if (!updatedOfficial) return;
		queryClient.setQueryData(["currentOfficial"], (old) => ({
			...old,
			official: {
				...(old?.official || {}),
				...updatedOfficial,
				_id:
					updatedOfficial._id ||
					updatedOfficial.id ||
					old?.official?._id ||
					old?.official?.id,
			},
		}));
	};

	const handleTabSelect = (tabKey) => {
		if (tabKey === "officials" && !isAdmin) return;
		setActiveTab(tabKey);
	};

	return (
		<>
			<ToastContainer
				position="top-right"
				autoClose={4000}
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

			<div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
				{/* Sidebar Navigation */}
				<aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-4">
					<div className="space-y-6">
						{/* Brand Header */}
						<AppLogo />
						{/* Nav Links */}
						<nav className="space-y-1">
							<button
								onClick={() => handleTabSelect("profile")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "profile" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<UserCircle className="h-4 w-4" />
								My Profile
							</button>
							<button
								onClick={() => handleTabSelect("overview")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "overview" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<LayoutDashboard className="h-4 w-4" />
								Dashboard Overview
							</button>

							<button
								onClick={() => handleTabSelect("bloodBanks")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "bloodBanks" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<Building2 className="h-4 w-4" />
								Blood Banks
							</button>

							<button
								onClick={() => handleTabSelect("camps")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "camps" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<CalendarDays className="h-4 w-4" />
								Camps &amp; Events
							</button>

							<button
								onClick={() => handleTabSelect("camp-registrations")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "camp-registrations" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<UserCheck className="h-4 w-4" />
								Camp Registrations
							</button>

							<button
								onClick={() => handleTabSelect("blood-reservations")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "blood-reservations" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<BookmarkCheck className="h-4 w-4" />
								Blood Reservations
							</button>

							<button
								onClick={() => handleTabSelect("donors")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
									activeTab === "donors" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<Users className="h-4 w-4" />
								Donor Directory
							</button>

							{/* Admin-Only Tab: Disabled & Greyed Out for Non-Admins */}
							<button
								type="button"
								disabled={!isAdmin}
								aria-disabled={!isAdmin}
								title={
									isAdmin ?
										"Manage official accounts"
									:	"Restricted to Admin accounts only"
								}
								onClick={() => handleTabSelect("officials")}
								className={`w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
									!isAdmin ?
										"bg-slate-50 text-slate-400 opacity-60 cursor-not-allowed select-none"
									: activeTab === "officials" ?
										"bg-rose-50 text-rose-700 cursor-pointer"
									:	"text-slate-600 hover:bg-slate-50 cursor-pointer"
								}`}>
								<span className="flex items-center gap-3">
									<ShieldCheck className="h-4 w-4 shrink-0" />
									Official Directory
								</span>

								{!isAdmin && (
									<span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-500">
										<Lock className="h-2.5 w-2.5" />
										Admin
									</span>
								)}
							</button>
						</nav>
					</div>

					{/* Logout */}
					<div className="pt-6 border-t border-slate-100">
						<button
							type="button"
							onClick={() => handleLogout()}
							disabled={isLoggingOut}
							className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
							<LogOut className="h-4 w-4 shrink-0" />
							{isLoggingOut ? "Logging out..." : "Log Out"}
						</button>
					</div>
				</aside>

				{/* Main Content Area */}
				<main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
					{activeTab === "profile" && (
						<OfficialProfileTab
							currentOfficial={currentOfficial}
							onProfileUpdated={handleProfileUpdated}
						/>
					)}
					{activeTab === "overview" && <DashboardOverview />}
					{activeTab === "bloodBanks" && (
						<BloodBanksTab currentOfficial={currentOfficial} />
					)}
					{activeTab === "camps" && (
						<CampsEventsTab currentOfficial={currentOfficial} />
					)}
					{activeTab === "donors" && <DonorDirectoryTab />}
					{isAdmin && activeTab === "officials" && <OfficialDirectoryTab />}
					{activeTab === "camp-registrations" && <CampRegistrationsTab />}
					{activeTab === "blood-reservations" && <BloodReservationsTab />}
				</main>
			</div>
			<Footer />
		</>
	);
}
