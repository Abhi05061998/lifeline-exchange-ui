import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SyncLoader } from "react-spinners";
import Select, { components } from "react-select";
import { ToastContainer, toast, Bounce } from "react-toastify";
import {
	Search,
	User,
	Phone,
	Droplet,
	CalendarDays,
	MapPin,
	Clock,
	CheckCircle2,
	Hourglass,
	XCircle,
	AlertCircle,
	Check,
} from "lucide-react";
import {
	fetchAllCampRegistrations,
	updateDonorCampRegistration,
} from "../../api/campRegistrationsApi";
import getDateTimeComponents from "../utils/getDateTimeComponents";

const STATUS_OPTIONS = [
	"All",
	"Not Donated",
	"Donated",
	"Rejected",
	"Cancelled",
];

const UPDATE_OPTIONS = [
	{ value: "Not Donated", label: "Not Donated" },
	{ value: "Donated", label: "Donated" },
	{ value: "Rejected", label: "Rejected" },
	{ value: "Cancelled", label: "Cancelled" },
];

const STATUS_META = {
	Donated: {
		label: "Donated",
		Icon: CheckCircle2,
		badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
		iconClass: "text-emerald-600",
		controlClass: "!bg-emerald-50/70 !border-emerald-200 !text-emerald-700",
		optionClass: "!text-emerald-700 hover:!bg-emerald-50",
	},
	Rejected: {
		label: "Rejected",
		Icon: AlertCircle,
		badgeClass: "bg-red-50 text-red-700 border-red-200",
		iconClass: "text-red-600",
		controlClass: "!bg-red-50/70 !border-red-200 !text-red-700",
		optionClass: "!text-red-700 hover:!bg-red-50",
	},
	Cancelled: {
		label: "Cancelled",
		Icon: XCircle,
		badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
		iconClass: "text-orange-600",
		controlClass: "!bg-orange-50/70 !border-orange-200 !text-orange-700",
		optionClass: "!text-orange-700 hover:!bg-orange-50",
	},
	"Not Donated": {
		label: "Not Donated",
		Icon: Hourglass,
		badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
		iconClass: "text-amber-600",
		controlClass: "!bg-amber-50/70 !border-amber-200 !text-amber-700",
		optionClass: "!text-amber-700 hover:!bg-amber-50",
	},
};

const getStatusMeta = (status) =>
	STATUS_META[status] || STATUS_META["Not Donated"];

const CustomDropdownIndicator = (props) => {
	return (
		<components.DropdownIndicator {...props}>
			<div className="flex items-center space-x-2 pr-1">
				<span className="h-4 w-px bg-slate-200"></span>
				<svg
					className="h-4 w-4 text-slate-400"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M19 9l-7 7-7-7"
					/>
				</svg>
			</div>
		</components.DropdownIndicator>
	);
};

export default function CampRegistrationTab() {
	const queryClient = useQueryClient();

	const { data: allRegistrations, isLoading } = useQuery({
		queryKey: ["CampRegistrations"],
		queryFn: fetchAllCampRegistrations,
	});

	const [registrations, setRegistrations] = useState([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState("All");
	const [draftStatuses, setDraftStatuses] = useState({});

	useEffect(() => {
		const list =
			Array.isArray(allRegistrations) ? allRegistrations
			: Array.isArray(allRegistrations?.registrations) ?
				allRegistrations.registrations
			: Array.isArray(allRegistrations?.data) ? allRegistrations.data
			: [];

		setRegistrations(list);
		setDraftStatuses((prev) => {
			const next = { ...prev };
			for (const reg of list) {
				if (reg?._id && !next[reg._id]) {
					next[reg._id] = reg.status || "Not Donated";
				}
			}
			return next;
		});
	}, [allRegistrations]);

	const { mutateAsync: updateRegistration, isPending: isUpdating } =
		useMutation({
			mutationFn: ({ id, status }) => updateDonorCampRegistration(id, status),
			onSuccess: (_, variables) => {
				setRegistrations((prev) =>
					prev.map((reg) =>
						reg._id === variables.id ?
							{ ...reg, status: variables.status }
						:	reg,
					),
				);
				queryClient.invalidateQueries({ queryKey: ["CampRegistrations"] });
				toast.success(`Donor marked as ${variables.status}.`, {
					position: "top-right",
					autoClose: 2500,
					theme: "light",
					transition: Bounce,
				});
			},
			onError: (err) => {
				console.error("Failed to update donor status:", err);
				toast.error("Failed to update donor status.", {
					position: "top-right",
					autoClose: 3500,
					theme: "light",
					transition: Bounce,
				});
			},
		});

	const filteredRegistrations = registrations.filter((reg) => {
		const matchesStatus = statusFilter === "All" || reg.status === statusFilter;
		const q = searchQuery.toLowerCase().trim();
		if (!q) return matchesStatus;

		const matchesSearch =
			reg.donor?.fullName?.toLowerCase().includes(q) ||
			reg.camp?.campName?.toLowerCase().includes(q) ||
			reg.donor?.bloodGroup?.toLowerCase().includes(q) ||
			reg.donor?.phone?.includes(q);
		return matchesStatus && matchesSearch;
	});

	const renderStatusBadge = (status) => {
		const meta = getStatusMeta(status);
		const StatusIcon = meta.Icon;

		return (
			<span
				className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.badgeClass}`}>
				<StatusIcon className={`h-3.5 w-3.5 ${meta.iconClass}`} />
				{status || meta.label}
			</span>
		);
	};

	const renderStatusSelect = (reg, selectedStatusValue, size = "desktop") => {
		const activeMeta = getStatusMeta(selectedStatusValue);
		const ActiveIcon = activeMeta.Icon;
		const isMobile = size === "mobile";

		return (
			<div className="relative">
				<span className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex items-center pointer-events-none">
					<ActiveIcon className={`h-4 w-4 ${activeMeta.iconClass}`} />
				</span>
				<Select
					options={UPDATE_OPTIONS}
					isDisabled={isUpdating}
					placeholder="-- Select Status --"
					onChange={(opt) => handleStatusChange(reg._id, opt)}
					value={
						UPDATE_OPTIONS.find((opt) => opt.value === selectedStatusValue) ||
						null
					}
					components={{
						DropdownIndicator: CustomDropdownIndicator,
					}}
					formatOptionLabel={(option) => <span>{option.label}</span>}
					classNames={{
						control: (state) =>
							`!rounded-xl !shadow-sm ${isMobile ? "!min-h-[38px]" : "!min-h-[40px]"} !font-semibold ${activeMeta.controlClass} ${
								state.isFocused ? "!ring-2 !ring-rose-500/20" : ""
							}`,
						valueContainer: () => "!pl-8",
						input: () => "!m-0 !p-0 !text-xs !font-semibold !text-slate-900",
						menu: () =>
							"!bg-white !border !border-slate-200 !rounded-xl !shadow-xl !overflow-hidden !z-50",
						option: (state) => {
							const optMeta = getStatusMeta(state.data?.value);
							return `!cursor-pointer !py-2 !px-3 !text-xs !font-semibold !transition-colors ${optMeta.optionClass} ${
								state.isFocused ? "!bg-slate-50" : "!bg-white"
							} ${state.isSelected ? "!bg-slate-100" : ""}`;
						},
						placeholder: () => "!text-slate-400 !text-xs !mx-0",
						singleValue: () =>
							`!text-xs !font-semibold !mx-0 ${activeMeta.iconClass}`,
					}}
				/>
			</div>
		);
	};

	const handleStatusChange = (regId, selectedOption) => {
		const nextStatus = selectedOption?.value || "Not Donated";
		setDraftStatuses((prev) => ({
			...prev,
			[regId]: nextStatus,
		}));
	};

	const handleSaveStatus = async (reg) => {
		const nextStatus = draftStatuses[reg._id] || reg.status || "Not Donated";
		try {
			await updateRegistration({ id: reg._id, status: nextStatus });
		} catch (err) {
			console.error(err);
		}
	};

	return (
		<>
			<ToastContainer />

			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900">
						Camp Registrations
					</h2>
					<p className="text-sm text-slate-500">
						Track registered donors, manage camp check-ins, and record completed
						donations.
					</p>
				</div>
			</header>

			<div className="space-y-6">
				{/* Search & Status Filter */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
					<div className="relative flex-1 max-w-md">
						<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by donor name, phone, camp, or blood group..."
							className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
						/>
					</div>

					<div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
						{STATUS_OPTIONS.map((statusOption) => (
							<button
								key={statusOption}
								type="button"
								onClick={() => setStatusFilter(statusOption)}
								className={`cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
									statusFilter === statusOption ?
										"bg-rose-600 text-white"
									:	"bg-slate-100 text-slate-600 hover:bg-slate-200/70"
								}`}>
								{statusOption}
							</button>
						))}
					</div>
				</div>

				{/* List Container */}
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
						: filteredRegistrations.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No donor registrations match your filter.
							</div>
						:	filteredRegistrations.map((reg) => {
								const selectedStatusValue =
									draftStatuses[reg._id] || reg.status || "Not Donated";

								return (
									<div
										key={`mobile-${reg._id}`}
										className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
										<div className="flex items-start justify-between gap-2">
											<div className="min-w-0">
												<p className="font-semibold text-slate-900 flex items-center gap-1.5">
													<User className="h-4 w-4 text-slate-400 shrink-0" />
													<span className="truncate">
														{reg.donor?.fullName || "Unknown Donor"}
													</span>
												</p>
												<a
													href={`tel:${reg.donor?.phone || ""}`}
													className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline mt-0.5">
													<Phone className="h-3.5 w-3.5 shrink-0" />
													{reg.donor?.phone || "N/A"}
												</a>
											</div>
											<div className="flex items-center gap-2 shrink-0">
												<span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-1 rounded-md">
													<Droplet className="h-3.5 w-3.5 shrink-0 fill-rose-700" />
													{reg.donor?.bloodGroup || "N/A"}
												</span>
												{renderStatusBadge(reg.status)}
											</div>
										</div>

										<div className="space-y-1 text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/70">
											<p className="font-medium text-slate-800 flex items-center gap-1.5">
												<CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" />
												{reg.camp?.campName || "Unknown Camp"}
											</p>
											<p className="flex items-center gap-1.5 text-rose-600">
												<MapPin className="h-3.5 w-3.5 text-rose-600 shrink-0" />
												{reg.camp?.venue || "N/A"}
											</p>
											<p className="flex items-center gap-1.5 text-rose-600">
												<Clock className="h-3.5 w-3.5 text-rose-600 shrink-0" />
												<strong>Donation Date :</strong>{" "}
												{reg.camp?.date ?
													getDateTimeComponents(reg.camp.date)
												:	"N/A"}
											</p>
										</div>

										<div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
											<div className="flex-1">
												{renderStatusSelect(reg, selectedStatusValue, "mobile")}
											</div>
											<button
												type="button"
												disabled={isUpdating}
												onClick={() => handleSaveStatus(reg)}
												className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-xl transition-colors cursor-pointer text-blue-600 bg-blue-50 hover:bg-blue-100 shrink-0">
												<Check className="h-3.5 w-3.5" />
												Save
											</button>
										</div>
									</div>
								);
							})
						}
					</div>

					{/* Desktop Table */}
					<div className="hidden md:block w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-180">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Donor &amp; Contact</th>
									<th className="py-3 px-4">Blood Group</th>
									<th className="py-3 px-4">Camp &amp; Venue</th>
									<th className="py-3 px-4">Donation Date</th>
									<th className="py-3 px-4">Status</th>
									<th className="py-3 px-4 text-right">Actions</th>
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
								: filteredRegistrations.length === 0 ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-slate-400">
											No donor registrations match your filter.
										</td>
									</tr>
								:	filteredRegistrations.map((reg) => {
										const selectedStatusValue =
											draftStatuses[reg._id] || reg.status || "Not Donated";

										return (
											<tr
												key={`desktop-${reg._id}`}
												className="hover:bg-slate-50/50 transition-colors">
												<td className="py-4 px-4 space-y-1">
													<p className="font-semibold text-slate-900">
														{reg.donor?.fullName || "Unknown Donor"}
													</p>
													<a
														href={`tel:${reg.donor?.phone || ""}`}
														className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
														<Phone className="h-3 w-3" />
														{reg.donor?.phone || "N/A"}
													</a>
												</td>
												<td className="py-4 px-4">
													<span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
														<Droplet className="h-3.5 w-3.5 fill-rose-700" />
														{reg.donor?.bloodGroup || "N/A"}
													</span>
												</td>
												<td className="py-4 px-4 space-y-1">
													<p className="font-medium text-slate-800">
														{reg.camp?.campName || "Unknown Camp"}
													</p>
													<p className="text-xs text-rose-600 flex items-center gap-1">
														<MapPin className="h-3 w-3 text-rose-600" />
														{reg.camp?.venue || "N/A"}
													</p>
												</td>
												<td className="py-4 px-4 text-xs text-rose-600">
													<div className="inline-flex items-center gap-1.5">
														<Clock className="h-3.5 w-3.5 text-rose-600" />
														{reg.camp?.date ?
															getDateTimeComponents(reg.camp.date)
														:	"N/A"}
													</div>
												</td>
												<td className="py-4 px-4 min-w-48">
													{renderStatusSelect(
														reg,
														selectedStatusValue,
														"desktop",
													)}
												</td>
												<td className="py-4 px-4 text-right whitespace-nowrap">
													<button
														type="button"
														disabled={isUpdating}
														onClick={() => handleSaveStatus(reg)}
														className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-blue-600 bg-blue-50 hover:bg-blue-100">
														<Check className="h-3.5 w-3.5" />
														Save
													</button>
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
