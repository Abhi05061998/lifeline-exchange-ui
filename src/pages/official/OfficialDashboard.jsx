import { useState } from "react";
import { Link } from "react-router-dom";
import {
	LayoutDashboard,
	Building2,
	Calendar,
	Users,
	ShieldCheck,
	LogOut,
	Plus,
	MapPin,
	Phone,
	Search,
} from "lucide-react";
import AppLogo from "../../components/ui/AppLogo";
import Footer from "../../components/Footer";
import DashboardOverview from "../../components/officialDashboardComponents/DashboardOverview";
import BloodBanksTab from "../../components/officialDashboardComponents/BloodBanksTab";
import CampsEventsTab from "../../components/officialDashboardComponents/CampsEventsTab";
import DonorDirectoryTab from "../../components/officialDashboardComponents/DonorDirectoryTab";
import OfficialDirectoryTab from "../../components/officialDashboardComponents/OfficialDirectoryTab";
export default function OfficialDashboard() {
	const [activeTab, setActiveTab] = useState("overview");
	const isAdmin = true;
	return (
		<>
			<div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
				{/* Sidebar Navigation */}
				<aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-4">
					<div className="space-y-6">
						{/* Brand Header */}
						<AppLogo />
						{/* Nav Links */}
						<nav className="space-y-1">
							<button
								onClick={() => setActiveTab("overview")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
									activeTab === "overview" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<LayoutDashboard className="h-4 w-4" />
								Dashboard Overview
							</button>
							<button
								onClick={() => setActiveTab("bloodBanks")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
									activeTab === "bloodBanks" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<Building2 className="h-4 w-4" />
								Blood Banks
							</button>
							<button
								onClick={() => setActiveTab("camps")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
									activeTab === "camps" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<Calendar className="h-4 w-4" />
								Camps & Events
							</button>
							<button
								onClick={() => setActiveTab("donors")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
									activeTab === "donors" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<Users className="h-4 w-4" />
								Donor Directory
							</button>

							{/* {isAdmin && ( */}
							<button
								onClick={() => setActiveTab("officials")}
								className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
									activeTab === "officials" ?
										"bg-rose-50 text-rose-700"
									:	"text-slate-600 hover:bg-slate-50"
								}`}>
								<ShieldCheck className="h-4 w-4" />
								Official Directory
							</button>
							{/* )} */}
						</nav>
					</div>

					{/* Logout / Exit */}
					<div className="pt-6 border-t border-slate-100">
						<Link
							to="/"
							className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors">
							<LogOut className="h-4 w-4" />
							Exit to Public Site
						</Link>
					</div>
				</aside>

				{/* Main Content Area */}
				<main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
					{activeTab === "overview" && <DashboardOverview />}

					{activeTab === "bloodBanks" && <BloodBanksTab />}
					{activeTab === "camps" && <CampsEventsTab />}
					{activeTab === "donors" && <DonorDirectoryTab />}
					{isAdmin && activeTab === "officials" && <OfficialDirectoryTab />}
				</main>
			</div>
			<Footer />
		</>
	);
}
