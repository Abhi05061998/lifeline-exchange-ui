import { useQuery } from "@tanstack/react-query";
import { SyncLoader } from "react-spinners";
import { Building2, Calendar, Users, Droplet } from "lucide-react";
import { fetchAllBloodBanks } from "../../api/bloodBankApi";
import { fetchCamps } from "../../api/campsApi";
import { fetchAllDonors } from "../../api/donorApi";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const createEmptyTotals = () => ({
	"A+": 0,
	"A-": 0,
	"B+": 0,
	"B-": 0,
	"O+": 0,
	"O-": 0,
	"AB+": 0,
	"AB-": 0,
});

const extractArray = (payload, keys = []) => {
	if (Array.isArray(payload)) return payload;
	for (const key of keys) {
		if (Array.isArray(payload?.[key])) return payload[key];
	}
	if (Array.isArray(payload?.data)) return payload.data;
	return [];
};

const bloodStockStatus = (units) => {
	const count = Math.max(0, Number(units) || 0);

	if (count === 0) return "Out of Stock";
	if (count <= 10) return "Critical";
	if (count <= 30) return "Low";
	if (count <= 80) return "Adequate";
	return "Surplus";
};

const stockBadgeStyles = {
	"Out of Stock": "bg-slate-100 text-slate-600 border-slate-200",
	Critical: "bg-rose-50 text-rose-700 border-rose-200",
	Low: "bg-amber-50 text-amber-700 border-amber-200",
	Adequate: "bg-emerald-50 text-emerald-700 border-emerald-200",
	Surplus: "bg-sky-50 text-sky-700 border-sky-200",
};

const stockBarColors = {
	"Out of Stock": "bg-slate-400",
	Critical: "bg-rose-600",
	Low: "bg-amber-500",
	Adequate: "bg-emerald-500",
	Surplus: "bg-sky-500",
};

export default function DashboardOverview() {
	const { data: bloodBanksRes, isLoading: isGettingBloodBanks } = useQuery({
		queryKey: ["bloodStock"],
		queryFn: fetchAllBloodBanks,
	});

	const { data: campsRes, isLoading: isGettingCamps } = useQuery({
		queryKey: ["camps"],
		queryFn: fetchCamps,
	});

	const { data: donorsRes, isLoading: isGettingDonors } = useQuery({
		queryKey: ["donors"],
		queryFn: fetchAllDonors,
	});

	const isLoading = isGettingBloodBanks || isGettingCamps || isGettingDonors;

	const bloodBanks = extractArray(bloodBanksRes, ["bloodBanks"]);
	const camps = extractArray(campsRes, ["camps"]);
	const donors = extractArray(donorsRes, ["donors"]);

	const totalBloodBanks = bloodBanks.length;

	const totalActiveCamps = camps.filter((camp) =>
		["Upcoming", "Ongoing"].includes(camp?.status),
	).length;

	const totalRegisteredDonors = donors.filter(
		(donor) => donor?.status === "Approved",
	).length;

	const bloodGroupTotals = bloodBanks.reduce((totals, bank) => {
		const inventory = bank?.inventory || {};

		for (const group of BLOOD_GROUPS) {
			const units = Number(inventory[group]) || 0;
			totals[group] += units;
		}

		return totals;
	}, createEmptyTotals());

	const totalBloodCount = BLOOD_GROUPS.reduce(
		(sum, group) => sum + bloodGroupTotals[group],
		0,
	);

	const stats = {
		totalBloodBanks,
		activeCamps: totalActiveCamps,
		registeredDonors: totalRegisteredDonors,
		totalUnits: totalBloodCount,
	};

	const bloodStock = BLOOD_GROUPS.map((group) => {
		const units = bloodGroupTotals[group];
		return {
			group,
			units,
			status: bloodStockStatus(units),
		};
	});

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

			{isLoading ?
				<div className="bg-white p-14 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center">
					<SyncLoader
						color="green"
						size={8}
					/>
				</div>
			:	<div className="space-y-6">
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
			}
		</>
	);
}
