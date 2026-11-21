import { useState } from "react";
import { Search, Phone, MapPin, CheckCircle2, Clock } from "lucide-react";

const BLOOD_GROUPS = ["All", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function DonorDirectoryTab() {
	const [donors] = useState([
		{
			_id: "d1",
			name: "Aritra Sen",
			bloodGroup: "O+",
			city: "Kolkata",
			phone: "9830111222",
			totalDonations: 4,
			isEligible: true,
			lastDonationDate: "2026-06-12",
		},
		{
			_id: "d2",
			name: "Sneha Roy",
			bloodGroup: "A-",
			city: "Bidhannagar",
			phone: "9830333444",
			totalDonations: 2,
			isEligible: false,
			lastDonationDate: "2026-10-05",
		},
		{
			_id: "d3",
			name: "Rohan Das",
			bloodGroup: "B+",
			city: "Howrah",
			phone: "9830555666",
			totalDonations: 6,
			isEligible: true,
			lastDonationDate: "2026-05-19",
		},
	]);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedGroup, setSelectedGroup] = useState("All");
	const [eligibilityFilter, setEligibilityFilter] = useState("All");

	const filteredDonors = donors.filter((donor) => {
		const matchesSearch =
			donor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			donor.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
			donor.phone.includes(searchQuery);

		const matchesGroup =
			selectedGroup === "All" || donor.bloodGroup === selectedGroup;

		const matchesEligibility =
			eligibilityFilter === "All" ||
			(eligibilityFilter === "Eligible" && donor.isEligible) ||
			(eligibilityFilter === "Cooldown" && !donor.isEligible);

		return matchesSearch && matchesGroup && matchesEligibility;
	});

	return (
		<>
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Donor Directory
					</h2>
					<p className="text-sm text-slate-500">
						Manage official institutions, inventory, and network participants.
					</p>
				</div>
			</header>
			<div className="space-y-6">
				{/* Search & Filter Controls */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between">
					<div className="relative flex-1 max-w-md">
						<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search donor by name, city, or phone..."
							className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
						/>
					</div>

					<div className="flex flex-wrap items-center gap-3">
						<select
							value={selectedGroup}
							onChange={(e) => setSelectedGroup(e.target.value)}
							className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500">
							{BLOOD_GROUPS.map((bg) => (
								<option
									key={bg}
									value={bg}>
									{bg === "All" ? "All Blood Groups" : `Group ${bg}`}
								</option>
							))}
						</select>

						<select
							value={eligibilityFilter}
							onChange={(e) => setEligibilityFilter(e.target.value)}
							className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500">
							<option value="All">All Statuses</option>
							<option value="Eligible">Eligible Now</option>
							<option value="Cooldown">In Cooldown</option>
						</select>
					</div>
				</div>

				{/* Donor Directory Table */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					<div className="w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-175">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Donor</th>
									<th className="py-3 px-4">Blood Group</th>
									<th className="py-3 px-4">City &amp; Contact</th>
									<th className="py-3 px-4">Donations</th>
									<th className="py-3 px-4">Eligibility</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{filteredDonors.length === 0 ?
									<tr>
										<td
											colSpan="5"
											className="py-8 text-center text-slate-400">
											No donors match the current filters.
										</td>
									</tr>
								:	filteredDonors.map((donor) => (
										<tr
											key={donor._id}
											className="hover:bg-slate-50/50 transition-colors">
											<td className="py-4 px-4">
												<p className="font-semibold text-slate-900">
													{donor.name}
												</p>
												<p className="text-xs text-slate-400">
													Last donated:{" "}
													{new Date(donor.lastDonationDate).toLocaleDateString(
														"en-IN",
														{
															day: "numeric",
															month: "short",
															year: "numeric",
														},
													)}
												</p>
											</td>

											<td className="py-4 px-4">
												<span className="inline-flex items-center justify-center h-8 w-10 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs">
													{donor.bloodGroup}
												</span>
											</td>

											<td className="py-4 px-4 space-y-1">
												<div className="flex items-center gap-1 text-xs text-slate-600">
													<MapPin className="h-3 w-3 text-slate-400" />
													<span>{donor.city}</span>
												</div>
												<a
													href={`tel:${donor.phone}`}
													className="inline-flex items-center gap-1 text-xs text-rose-600 font-medium hover:underline">
													<Phone className="h-3 w-3" />
													{donor.phone}
												</a>
											</td>

											<td className="py-4 px-4 font-semibold text-slate-700">
												{donor.totalDonations}
											</td>

											<td className="py-4 px-4 whitespace-nowrap">
												{donor.isEligible ?
													<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
														<CheckCircle2 className="h-3.5 w-3.5" />
														Eligible
													</span>
												:	<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
														<Clock className="h-3.5 w-3.5" />
														In Cooldown
													</span>
												}
											</td>
										</tr>
									))
								}
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</>
	);
}
