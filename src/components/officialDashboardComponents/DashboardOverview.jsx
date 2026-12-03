import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SyncLoader } from "react-spinners";
import { Building2, Calendar, Users, Droplet } from "lucide-react";
import { fetchAllBloodBanks } from "../../api/bloodBankApi";
import { fetchCamps } from "../../api/campsApi";
import { fetchAllDonors } from "../../api/donorApi";

export default function DashboardOverview() {
	const { data: bloodBanks, isLoading } = useQuery({
		queryKey: ["bloodStock"],
		queryFn: fetchAllBloodBanks,
	});
	const { data: camps, isLoading: isGettingCamps } = useQuery({
		queryKey: ["camps"],
		queryFn: fetchCamps,
	});
	const { data: donors, isLoading: isGettingDonors } = useQuery({
		queryKey: ["donors"],
		queryFn: fetchAllDonors,
	});
	console.log(bloodBanks);

	const totalBloodBanks = bloodBanks?.length;
	const totalActiveCamps = camps?.filter((camp) =>
		["Upcoming", "Ongoing"].includes(camp.status),
	).length;
	const totalRegisteredDonors = donors?.data.filter(
		(donor) => donor.status === "Approved",
	).length;
	const bankTotal = Object.entries(bloodBanks?.inventory || {}).reduce(
		(sum, [, units]) => sum + Number(units),
		0,
	);
	console.log(bankTotal);
	const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
	const stats = {
		totalBloodBanks: totalBloodBanks,
		activeCamps: totalActiveCamps,
		registeredDonors: totalRegisteredDonors,
		totalUnits: 342,
	};
	const bloodStockStatus = (units) => {
		const count = Math.max(0, Number(units) || 0);

		if (count === 0) return "Out of Stock";
		if (count <= 10) return "Critical";
		if (count <= 30) return "Low";
		if (count <= 80) return "Adequate";
		return "Surplus";
	};
	const bloodStock = [
		{ group: "A+", units: 64, status: "Adequate" },
		{ group: "A-", units: 12, status: "Low" },
		{ group: "B+", units: 78, status: "Adequate" },
		{ group: "B-", units: 9, status: "Critical" },
		{ group: "O+", units: 92, status: "Adequate" },
		{ group: "O-", units: 7, status: "Critical" },
		{ group: "AB+", units: 54, status: "Adequate" },
		{ group: "AB-", units: 26, status: "Low" },
	];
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

	const maxUnits = Math.max(...bloodStock.map((item) => item.units), 100);

	return (
		<>
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-xl sm:text-2xl font-bold text-slate-900 capitalize">
						Dashboard Overview
					</h2>
					<p className="text-sm text-slate-500">
						Monitor real-time blood inventory levels, upcoming donation camps,
						and registered donor activity.
					</p>
				</div>
			</header>

			<div className="space-y-6">
				{/* Top 4 KPI Metric Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
					<div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between gap-4">
						<div className="space-y-1.5 sm:space-y-2 min-w-0">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Total Blood Banks
							</span>
							<p className="text-2xl sm:text-3xl font-bold text-slate-900">
								{stats.totalBloodBanks}
							</p>
							<p className="text-xs text-emerald-600 font-medium">
								Active network facilities
							</p>
						</div>
						<div className="p-3 bg-rose-50 text-rose-600 rounded-xl shrink-0">
							<Building2 className="h-5 w-5" />
						</div>
					</div>

					<div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between gap-4">
						<div className="space-y-1.5 sm:space-y-2 min-w-0">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Active Camps
							</span>
							<p className="text-2xl sm:text-3xl font-bold text-slate-900">
								{stats.activeCamps}
							</p>
							<p className="text-xs text-blue-600 font-medium">
								Upcoming &amp; Ongoing
							</p>
						</div>
						<div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
							<Calendar className="h-5 w-5" />
						</div>
					</div>

					<div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between gap-4">
						<div className="space-y-1.5 sm:space-y-2 min-w-0">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Registered Donors
							</span>
							<p className="text-2xl sm:text-3xl font-bold text-slate-900">
								{stats.registeredDonors}
							</p>
							<p className="text-xs text-emerald-600 font-medium">
								Verified platform members
							</p>
						</div>
						<div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
							<Users className="h-5 w-5" />
						</div>
					</div>

					<div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between gap-4">
						<div className="space-y-1.5 sm:space-y-2 min-w-0">
							<span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
								Units Available
							</span>
							<p className="text-2xl sm:text-3xl font-bold text-slate-900">
								{stats.totalUnits}
							</p>
							<p className="text-xs text-rose-600 font-medium">
								Across all blood groups
							</p>
						</div>
						<div className="p-3 bg-rose-50 text-rose-600 rounded-xl shrink-0">
							<Droplet className="h-5 w-5 fill-red-600" />
						</div>
					</div>
				</div>

				{/* Full-Width Network Blood Stock Summary */}
				<div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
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

					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
						{bloodStock.map((item) => {
							const widthPercent = Math.min(
								Math.round((item.units / maxUnits) * 100),
								100,
							);

							return (
								<div
									key={item.group}
									className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3">
									<div className="flex items-center justify-between gap-2">
										<div className="flex items-center gap-2.5 min-w-0">
											<span className="h-9 w-9 rounded-lg bg-rose-100 text-rose-700 font-bold text-sm flex items-center justify-center shrink-0">
												{item.group}
											</span>
											<div className="min-w-0">
												<p className="text-sm font-bold text-slate-900 truncate">
													{item.units} {item.units === 1 ? "Unit" : "Units"}
												</p>
												<p className="text-[11px] text-slate-400">
													Network Total
												</p>
											</div>
										</div>

										<span
											className={`px-2.5 py-0.5 rounded-full text-xs font-medium border shrink-0 ${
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
			</div>
		</>
	);
}
