import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { SyncLoader } from "react-spinners";
import {
	Search,
	Phone,
	MapPin,
	CheckCircle2,
	Clock,
	Calendar,
	User,
} from "lucide-react";
import getDateTimeComponents from "../utils/getDateTimeComponents";
import { fetchAllDonors, updateDonorRecord } from "../../api/donorApi";

const BLOOD_GROUPS = ["All", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const COOLDOWN_DAYS = 90;

const getEligibilityInfo = (lastDonationDate) => {
	if (!lastDonationDate) {
		return {
			isEligible: true,
			daysSinceDonation: null,
			daysRemaining: 0,
		};
	}

	const parsedDate = new Date(lastDonationDate);
	if (Number.isNaN(parsedDate.getTime())) {
		return {
			isEligible: true,
			daysSinceDonation: null,
			daysRemaining: 0,
		};
	}

	const msPerDay = 1000 * 60 * 60 * 24;
	const daysSinceDonation = Math.floor(
		(Date.now() - parsedDate.getTime()) / msPerDay,
	);
	const isEligible = daysSinceDonation >= COOLDOWN_DAYS;
	const daysRemaining = isEligible ? 0 : COOLDOWN_DAYS - daysSinceDonation;

	return {
		isEligible,
		daysSinceDonation,
		daysRemaining,
	};
};

const renderStatusBadge = (status) => {
	switch (status) {
		case "Approved":
			return (
				<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
					Approved
				</span>
			);
		case "Rejected":
			return (
				<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
					Rejected
				</span>
			);
		case "Pending":
		default:
			return (
				<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
					{status || "Pending"}
				</span>
			);
	}
};

export default function DonorDirectoryTab() {
	const queryClient = useQueryClient();

	const {
		data: donorResponse,
		isLoading,
		isError,
		error,
	} = useQuery({
		queryKey: ["Donors"],
		queryFn: fetchAllDonors,
	});

	const { mutate: mutateDonor, isPending: isUpdating } = useMutation({
		mutationFn: ({ id, status }) => updateDonorRecord(id, status),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["Donors"] });
			toast.success(
				variables?.status ?
					`Donor marked as ${variables.status}.`
				:	"Donor updated successfully.",
				{
					position: "top-right",
					autoClose: 2500,
					theme: "light",
					transition: Bounce,
				},
			);
		},
		onError: (err) => {
			const message =
				err?.response?.data?.message ||
				err?.response?.data?.error ||
				err?.message ||
				"Failed to update donor.";
			toast.error(message, {
				position: "top-right",
				autoClose: 3500,
				theme: "light",
				transition: Bounce,
			});
		},
	});

	let donors = [];
	if (Array.isArray(donorResponse)) {
		donors = donorResponse;
	} else if (Array.isArray(donorResponse?.data)) {
		donors = donorResponse.data;
	} else if (Array.isArray(donorResponse?.donors)) {
		donors = donorResponse.donors;
	}

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedGroup, setSelectedGroup] = useState("All");
	const [eligibilityFilter, setEligibilityFilter] = useState("All");
	const [statusFilter, setStatusFilter] = useState("All");

	const q = searchQuery.toLowerCase().trim();

	const filteredDonors = donors.filter((donor) => {
		const { isEligible } = getEligibilityInfo(donor.lastDonationDate);
		const currentStatus = donor.status || "Pending";

		const matchesSearch =
			!q ||
			donor.fullName?.toLowerCase().includes(q) ||
			donor.city?.toLowerCase().includes(q) ||
			donor.phone?.toLowerCase().includes(q) ||
			donor.email?.toLowerCase().includes(q);

		const matchesGroup =
			selectedGroup === "All" || donor.bloodGroup === selectedGroup;

		const matchesEligibility =
			eligibilityFilter === "All" ||
			(eligibilityFilter === "Eligible" && isEligible) ||
			(eligibilityFilter === "Cooldown" && !isEligible);

		const matchesStatus =
			statusFilter === "All" || currentStatus === statusFilter;

		return matchesSearch && matchesGroup && matchesEligibility && matchesStatus;
	});

	const handleStatusChange = (donorId, nextStatus) => {
		mutateDonor({
			id: donorId,
			status: nextStatus,
		});
	};

	const renderStatusControl = (donor) => {
		const currentStatus = donor.status || "Pending";
		const isPending = currentStatus === "Pending";

		return (
			<div className="flex items-center gap-2">
				{renderStatusBadge(currentStatus)}
				{isPending && (
					<select
						aria-label={`Change status for ${donor.fullName}`}
						disabled={isUpdating}
						value={currentStatus}
						onChange={(e) => handleStatusChange(donor._id, e.target.value)}
						className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50">
						<option
							value="Pending"
							disabled>
							Pending
						</option>
						<option value="Approved">Approved</option>
						<option value="Rejected">Rejected</option>
					</select>
				)}
			</div>
		);
	};

	return (
		<>
			<ToastContainer />

			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Donor Directory
					</h2>
					<p className="text-sm text-slate-500">
						View registered donors, check 90-day donation eligibility, and
						manage donor status.
					</p>
				</div>
			</header>

			<div className="space-y-6">
				{/* Search & Filter Controls */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4 justify-between">
					<div className="relative flex-1 max-w-md">
						<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by name, city, phone, or email..."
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
							value={statusFilter}
							onChange={(e) => setStatusFilter(e.target.value)}
							className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500">
							<option value="All">All Account Statuses</option>
							<option value="Pending">Pending</option>
							<option value="Approved">Approved</option>
							<option value="Rejected">Rejected</option>
						</select>

						<select
							value={eligibilityFilter}
							onChange={(e) => setEligibilityFilter(e.target.value)}
							className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500">
							<option value="All">All Eligibility</option>
							<option value="Eligible">Eligible (90+ Days)</option>
							<option value="Cooldown">In Cooldown (less than 90 Days)</option>
						</select>
					</div>
				</div>

				{/* Donor Directory Container */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					{/* Mobile Cards */}
					<div className="space-y-4 md:hidden">
						{isLoading ?
							<div className="flex items-center justify-center py-8 w-full">
								<SyncLoader
									color="green"
									size={8}
								/>
							</div>
						: isError ?
							<div className="py-8 text-center text-sm text-rose-600">
								{error?.message || "Failed to load donors."}
							</div>
						: filteredDonors.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No donors match the current filters.
							</div>
						:	filteredDonors.map((donor) => {
								const { isEligible, daysRemaining } = getEligibilityInfo(
									donor.lastDonationDate,
								);

								return (
									<div
										key={`mobile-${donor._id}`}
										className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
										<div className="flex items-start justify-between gap-2">
											<div className="min-w-0 space-y-1">
												<p className="font-semibold text-slate-900 flex items-center gap-1.5">
													<User className="h-4 w-4 text-slate-400 shrink-0" />
													{donor.fullName}
												</p>
												<p className="text-xs text-slate-500">
													{donor.age ? `${donor.age} yrs` : "N/A"}
													{donor.gender ? ` • ${donor.gender}` : ""}
												</p>
												<div className="flex items-center gap-1 text-xs text-slate-600">
													<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
													<span>
														{donor.city}
														{donor.state ? `, ${donor.state}` : ""}
													</span>
												</div>
												<a
													href={`tel:${donor.phone || ""}`}
													className="inline-flex items-center gap-1 text-xs text-rose-600 font-medium hover:underline">
													<Phone className="h-3.5 w-3.5 shrink-0" />
													{donor.phone || "N/A"}
												</a>
											</div>

											<span className="inline-flex items-center justify-center h-8 w-10 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs shrink-0">
												{donor.bloodGroup}
											</span>
										</div>

										<div className="space-y-1 text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/70">
											<p className="flex items-center gap-1.5">
												<Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
												<span>
													<strong>Registered on:</strong>{" "}
													{donor.createdAt ?
														getDateTimeComponents(donor.createdAt)
													:	"N/A"}
												</span>
											</p>
											<p className="flex items-center gap-1.5 text-rose-700 font-medium">
												<Calendar className="h-3.5 w-3.5 text-rose-700 shrink-0" />
												<span>
													<strong>Last donated:</strong>{" "}
													{donor.lastDonationDate ?
														getDateTimeComponents(donor.lastDonationDate)
													:	"Never / N/A"}
												</span>
											</p>
											<div className="pt-1 flex items-center gap-2 flex-wrap">
												{isEligible ?
													<span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
														<CheckCircle2 className="h-3.5 w-3.5" />
														Eligible
													</span>
												:	<span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
														<Clock className="h-3.5 w-3.5" />
														In Cooldown
													</span>
												}
												{!isEligible && daysRemaining > 0 && (
													<span className="text-[11px] text-amber-700">
														{daysRemaining}{" "}
														{daysRemaining === 1 ? "day" : "days"} left
													</span>
												)}
											</div>
										</div>

										<div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
											{renderStatusControl(donor)}
										</div>
									</div>
								);
							})
						}
					</div>

					{/* Desktop Table */}
					<div className="hidden md:block w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-215">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Donor</th>
									<th className="py-3 px-4">Blood Group</th>
									<th className="py-3 px-4">City &amp; Contact</th>
									<th className="py-3 px-4">Registered on</th>
									<th className="py-3 px-4">Eligibility</th>
									<th className="py-3 px-4">Status &amp; Action</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{isLoading ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center">
											<div className="flex items-center justify-center w-full">
												<SyncLoader
													color="green"
													size={8}
												/>
											</div>
										</td>
									</tr>
								: isError ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-rose-600">
											{error?.message || "Failed to load donors."}
										</td>
									</tr>
								: filteredDonors.length === 0 ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-slate-400">
											No donors match the current filters.
										</td>
									</tr>
								:	filteredDonors.map((donor) => {
										const { isEligible, daysRemaining } = getEligibilityInfo(
											donor.lastDonationDate,
										);

										return (
											<tr
												key={`desktop-${donor._id}`}
												className="hover:bg-slate-50/50 transition-colors">
												<td className="py-4 px-4 space-y-1">
													<p className="font-semibold text-slate-900">
														{donor.fullName}
													</p>
													<p className="text-xs text-slate-500">
														{donor.age ? `${donor.age} yrs` : "N/A"}
														{donor.gender ? ` • ${donor.gender}` : ""}
													</p>
													<p className="text-xs text-rose-700 font-medium flex items-center gap-1">
														<Calendar className="h-3 w-3 shrink-0" />
														<span>
															Last donated:{" "}
															{donor.lastDonationDate ?
																getDateTimeComponents(donor.lastDonationDate)
															:	"Never / N/A"}
														</span>
													</p>
												</td>

												<td className="py-4 px-4">
													<span className="inline-flex items-center justify-center h-8 w-10 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs">
														{donor.bloodGroup}
													</span>
												</td>

												<td className="py-4 px-4 space-y-1">
													<div className="flex items-center gap-1 text-xs text-slate-600">
														<MapPin className="h-3 w-3 text-slate-400 shrink-0" />
														<span>
															{donor.city}
															{donor.state ? `, ${donor.state}` : ""}
														</span>
													</div>
													<a
														href={`tel:${donor.phone || ""}`}
														className="inline-flex items-center gap-1 text-xs text-rose-600 font-medium hover:underline">
														<Phone className="h-3 w-3 shrink-0" />
														{donor.phone || "N/A"}
													</a>
												</td>

												<td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
													{donor.createdAt ?
														getDateTimeComponents(donor.createdAt)
													:	"N/A"}
												</td>

												<td className="py-4 px-4 whitespace-nowrap space-y-1">
													<div>
														{isEligible ?
															<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
																<CheckCircle2 className="h-3.5 w-3.5" />
																Eligible
															</span>
														:	<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
																<Clock className="h-3.5 w-3.5" />
																In Cooldown
															</span>
														}
													</div>
													{!isEligible && daysRemaining > 0 && (
														<p className="text-[11px] text-amber-700">
															{daysRemaining}{" "}
															{daysRemaining === 1 ? "day" : "days"} left
														</p>
													)}
												</td>

												<td className="py-4 px-4 whitespace-nowrap">
													{renderStatusControl(donor)}
												</td>
											</tr>
										);
									})
								}
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</>
	);
}
