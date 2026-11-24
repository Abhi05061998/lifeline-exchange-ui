import {
	Building2,
	Calendar,
	Users,
	Droplet,
	Activity,
	AlertTriangle,
	CheckCircle2,
	Clock,
	Plus,
} from "lucide-react";
import { ToastContainer, toast, Bounce } from "react-toastify";

export default function DashboardOverview(
	{
		stats = {
			totalBloodBanks: 12,
			activeCamps: 5,
			registeredDonors: 148,
			totalUnits: 342,
		},
		bloodStock = [
			{ group: "A+", units: 64, status: "Adequate" },
			{ group: "A-", units: 12, status: "Low" },
			{ group: "B+", units: 78, status: "Adequate" },
			{ group: "B-", units: 9, status: "Critical" },
			{ group: "O+", units: 92, status: "Adequate" },
			{ group: "O-", units: 7, status: "Critical" },
			{ group: "AB+", units: 54, status: "Adequate" },
			{ group: "AB-", units: 26, status: "Low" },
		],
		recentActivity = [
			{
				id: 1,
				type: "alert",
				title: "Low O- Inventory Alert",
				description: "Central City Blood Bank dropped below 10 units.",
				time: "18 mins ago",
			},
			{
				id: 2,
				type: "camp",
				title: "Camp Status Updated",
				description: "Behala Civic Center Drive marked as Ongoing.",
				time: "2 hours ago",
			},
			{
				id: 3,
				type: "donor",
				title: "New Donor Registrations",
				description: "14 new donors registered across Kolkata branches.",
				time: "5 hours ago",
			},
			{
				id: 4,
				type: "bank",
				title: "Blood Bank Verified",
				description: "Salt Lake Regional Blood Center added to network.",
				time: "1 day ago",
			},
		],
	},
	activeTab,
) {
	const stockBadgeStyles = {
		Adequate: "bg-emerald-50 text-emerald-700 border-emerald-200",
		Low: "bg-amber-50 text-amber-700 border-amber-200",
		Critical: "bg-rose-50 text-rose-700 border-rose-200",
	};

	const stockBarColors = {
		Adequate: "bg-emerald-500",
		Low: "bg-amber-500",
		Critical: "bg-rose-600",
	};

	const activityIcons = {
		alert: <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />,
		camp: <Calendar className="h-4 w-4 text-blue-600 shrink-0" />,
		donor: <Users className="h-4 w-4 text-emerald-600 shrink-0" />,
		bank: <CheckCircle2 className="h-4 w-4 text-slate-700 shrink-0" />,
	};

	// Used to calculate relative progress bar width visually
	const maxUnits = Math.max(...bloodStock.map((item) => item.units), 100);

	return (
		<>
			<ToastContainer />
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Dashboard Overview
					</h2>
					<p className="text-sm text-slate-500">
						Manage official institutions, inventory, and network participants.
					</p>
				</div>
			</header>
			<div className="space-y-6">
				{/* Top 4 KPI Metric Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between">
						<div className="space-y-2">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Total Blood Banks
							</span>
							<p className="text-3xl font-bold text-slate-900">
								{stats.totalBloodBanks}
							</p>
							<p className="text-xs text-emerald-600 font-medium">
								Active network facilities
							</p>
						</div>
						<div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
							<Building2 className="h-5 w-5" />
						</div>
					</div>

					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between">
						<div className="space-y-2">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Active Camps
							</span>
							<p className="text-3xl font-bold text-slate-900">
								{stats.activeCamps}
							</p>
							<p className="text-xs text-blue-600 font-medium">
								Upcoming &amp; Ongoing
							</p>
						</div>
						<div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
							<Calendar className="h-5 w-5" />
						</div>
					</div>

					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between">
						<div className="space-y-2">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Registered Donors
							</span>
							<p className="text-3xl font-bold text-slate-900">
								{stats.registeredDonors}
							</p>
							<p className="text-xs text-emerald-600 font-medium">
								Verified platform members
							</p>
						</div>
						<div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
							<Users className="h-5 w-5" />
						</div>
					</div>

					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between">
						<div className="space-y-2">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Units Available
							</span>
							<p className="text-3xl font-bold text-slate-900">
								{stats.totalUnits}
							</p>
							<p className="text-xs text-rose-600 font-medium">
								Across all blood groups
							</p>
						</div>
						<div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
							<Droplet className="h-5 w-5 fill-red-600" />
						</div>
					</div>
				</div>

				{/* Bottom Two-Column Split: Aggregated Blood Stock & Recent Activity */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Left 2 Columns: Network Blood Stock Summary */}
					<div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
						<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
							<div>
								<h3 className="text-lg font-bold text-slate-900">
									Network Blood Stock Summary
								</h3>
								<p className="text-xs text-slate-500">
									Aggregated unit availability across all registered blood banks
								</p>
							</div>
							<span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">
								8 Blood Groups
							</span>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							{bloodStock.map((item) => {
								const widthPercent = Math.min(
									Math.round((item.units / maxUnits) * 100),
									100,
								);

								return (
									<div
										key={item.group}
										className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3">
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-2.5">
												<span className="h-9 w-9 rounded-lg bg-rose-100 text-rose-700 font-bold text-sm flex items-center justify-center">
													{item.group}
												</span>
												<div>
													<p className="text-sm font-bold text-slate-900">
														{item.units} Units
													</p>
													<p className="text-[11px] text-slate-400">
														Network Total
													</p>
												</div>
											</div>

											<span
												className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
													stockBadgeStyles[item.status] ||
													"bg-slate-100 text-slate-600 border-slate-200"
												}`}>
												{item.status}
											</span>
										</div>

										{/* Visual Capacity Bar */}
										<div className="w-full h-2 bg-slate-200/75 rounded-full overflow-hidden">
											<div
												className={`h-full rounded-full transition-all duration-300 ${
													stockBarColors[item.status] || "bg-slate-500"
												}`}
												style={{ width: `${widthPercent}%` }}
											/>
										</div>
									</div>
								);
							})}
						</div>
					</div>

					{/* Right Column: Read-Only Recent Network Activity */}
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
						<div className="flex items-center justify-between">
							<div>
								<h3 className="text-lg font-bold text-slate-900">
									Recent Activity
								</h3>
								<p className="text-xs text-slate-500">
									Latest network alerts &amp; updates
								</p>
							</div>
							<Activity className="h-4 w-4 text-slate-400" />
						</div>

						{recentActivity.length === 0 ?
							<div className="text-center py-8 text-sm text-slate-400">
								No recent network activity recorded.
							</div>
						:	<div className="space-y-4">
								{recentActivity.map((activity) => (
									<div
										key={activity.id}
										className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50/40">
										<div className="mt-0.5 p-2 rounded-lg bg-white border border-slate-100 shadow-2xs">
											{activityIcons[activity.type] || (
												<Activity className="h-4 w-4 text-slate-500" />
											)}
										</div>
										<div className="space-y-1 min-w-0 flex-1">
											<p className="text-sm font-semibold text-slate-900">
												{activity.title}
											</p>
											<p className="text-xs text-slate-500 leading-relaxed">
												{activity.description}
											</p>
											<div className="flex items-center gap-1 text-[11px] text-slate-400 pt-0.5">
												<Clock className="h-3 w-3" />
												<span>{activity.time}</span>
											</div>
										</div>
									</div>
								))}
							</div>
						}
					</div>
				</div>
			</div>
		</>
	);
}
