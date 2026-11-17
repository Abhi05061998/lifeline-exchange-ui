import { useState } from "react";
import { Link } from "react-router-dom";
import {
	LayoutDashboard,
	Building2,
	Calendar,
	Users,
	Droplet,
	LogOut,
	Plus,
	MapPin,
	Phone,
	Search,
} from "lucide-react";

export default function OfficialDashboard() {
	const [activeTab, setActiveTab] = useState("bloodBanks");

	return (
		<div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
			{/* Sidebar Navigation */}
			<aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-6">
				<div className="space-y-6">
					{/* Brand Header */}
					<div className="flex items-center gap-2">
						<div className="bg-rose-600 p-2 rounded-xl text-white">
							<Droplet className="h-6 w-6" />
						</div>
						<div>
							<h1 className="font-bold text-slate-900">Lifeline Exchange</h1>
							<p className="text-xs text-rose-600 font-medium">
								Official Admin Portal
							</p>
						</div>
					</div>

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
				{/* Top Header Bar */}
				<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
					<div>
						<h2 className="text-2xl font-bold text-slate-900 capitalize">
							{activeTab === "bloodBanks" ?
								"Blood Bank Management"
							:	`${activeTab} Control Panel`}
						</h2>
						<p className="text-sm text-slate-500">
							Manage official institutions, inventory, and network participants.
						</p>
					</div>

					<button
						onClick={() => alert("Open Blood Bank Creation Modal")}
						className="cursor-pointer inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm">
						<Plus className="h-4 w-4" />
						Add New Blood Bank
					</button>
				</header>

				{/* Quick Metric Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
						<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
							Total Blood Banks
						</span>
						<p className="text-3xl font-bold text-slate-900">12</p>
						<p className="text-xs text-emerald-600 font-medium">
							Active across regions
						</p>
					</div>
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
						<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
							Active Camps
						</span>
						<p className="text-3xl font-bold text-slate-900">5</p>
						<p className="text-xs text-blue-600 font-medium">
							Upcoming & Ongoing
						</p>
					</div>
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
						<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
							Registered Donors
						</span>
						<p className="text-3xl font-bold text-slate-900">148</p>
						<p className="text-xs text-rose-600 font-medium">
							Ready for dispatch
						</p>
					</div>
				</div>

				{/* Data Management Section */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
					<div className="flex flex-col sm:flex-row justify-between items-center gap-4">
						<h3 className="text-lg font-bold text-slate-900">
							Registered Blood Banks
						</h3>

						{/* Search Filter Bar */}
						<div className="relative w-full sm:w-72">
							<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
							<input
								type="text"
								placeholder="Search blood bank..."
								className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
							/>
						</div>
					</div>

					{/* Table Container */}
					<div className="w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-[700px]">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Blood Bank Name</th>
									<th className="py-3 px-4">License No.</th>
									<th className="py-3 px-4">Location / City</th>
									<th className="py-3 px-4">Contact</th>
									<th className="py-3 px-4">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								<tr className="hover:bg-slate-50/50 transition-colors">
									<td className="py-4 px-4 font-semibold text-slate-900">
										Central City Blood Bank
									</td>
									<td className="py-4 px-4 text-slate-600 font-mono text-xs">
										LIC-WB-2026-991
									</td>
									<td className="py-4 px-4 text-slate-600">
										<div className="flex items-center gap-1">
											<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
											<span>Kolkata, West Bengal</span>
										</div>
									</td>
									<td className="py-4 px-4 text-slate-600">
										<a
											href="tel:9831000000"
											className="inline-flex items-center gap-1.5 text-rose-600 font-medium hover:underline">
											<Phone className="h-3.5 w-3.5" /> 9831000000
										</a>
									</td>
									<td className="py-4 px-4 space-x-2">
										<button className="text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
											Edit
										</button>
										<button className="text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">
											Delete
										</button>
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</main>
		</div>
	);
}
