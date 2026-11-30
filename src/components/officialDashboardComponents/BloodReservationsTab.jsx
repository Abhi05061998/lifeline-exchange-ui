import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { SyncLoader } from "react-spinners";
import {
	Search,
	Droplet,
	Building2,
	User,
	Phone,
	Clock,
	FileText,
	CheckCircle2,
	Hourglass,
	XCircle,
	FlaskConical,
} from "lucide-react";
import {
	fetchAllBloodReservations,
	updateBloodReservationStatus,
} from "../../api/bloodReservationApi";
import getDateTimeComponents from "../utils/getDateTimeComponents";

const STATUS_OPTIONS = [
	"All",
	"Pending",
	"Cross matching",
	"Reserved",
	"Rejected",
	"Fulfilled",
	"Deadline Expired",
];

const getBloodBankName = (item) => {
	if (typeof item?.bloodBankId === "object" && item.bloodBankId !== null) {
		return item.bloodBankId.name || item.bloodBankId.bloodBankName || "N/A";
	}
	return item?.bloodBankName || "N/A";
};

const renderStatusBadge = (status) => {
	switch (status) {
		case "Reserved":
			return (
				<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
					<CheckCircle2 className="h-3.5 w-3.5" />
					Reserved
				</span>
			);
		case "Fulfilled":
			return (
				<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
					<CheckCircle2 className="h-3.5 w-3.5" />
					Fulfilled
				</span>
			);
		case "Rejected":
			return (
				<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
					<XCircle className="h-3.5 w-3.5" />
					Rejected
				</span>
			);
		case "Deadline Expired":
			return (
				<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200">
					<XCircle className="h-3.5 w-3.5" />
					Deadline Expired
				</span>
			);
		case "Cross matching":
			return (
				<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
					<FlaskConical className="h-3.5 w-3.5" />
					Cross matching
				</span>
			);
		case "Pending":
		default:
			return (
				<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
					<Hourglass className="h-3.5 w-3.5" />
					{status || "Pending"}
				</span>
			);
	}
};

export default function BloodReservationsTab() {
	const queryClient = useQueryClient();

	const { data: allReservations, isLoading } = useQuery({
		queryKey: ["BloodReservations"],
		queryFn: fetchAllBloodReservations,
	});

	const [reservations, setReservations] = useState([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState("All");

	useEffect(() => {
		const list =
			Array.isArray(allReservations) ? allReservations
			: Array.isArray(allReservations?.reservations) ?
				allReservations.reservations
			: Array.isArray(allReservations?.data) ? allReservations.data
			: [];
		setReservations(list);
	}, [allReservations]);

	const { mutateAsync: updateStatus, isPending: isUpdating } = useMutation({
		mutationFn: ({ id, status }) => updateBloodReservationStatus(id, status),
		onSuccess: (_, variables) => {
			setReservations((prev) =>
				prev.map((item) =>
					item._id === variables.id ?
						{ ...item, status: variables.status }
					:	item,
				),
			);
			queryClient.invalidateQueries({ queryKey: ["BloodReservations"] });
			queryClient.invalidateQueries({ queryKey: ["BloodBanks"] });
			toast.success(`Reservation marked as ${variables.status}.`, {
				position: "top-right",
				autoClose: 2500,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Failed to update reservation:", err);
			toast.error("Failed to update reservation status.", {
				position: "top-right",
				autoClose: 3500,
				theme: "light",
				transition: Bounce,
			});
		},
	});

	const filteredReservations = reservations.filter((item) => {
		const matchesStatus =
			statusFilter === "All" || item.status === statusFilter;
		const q = searchQuery.toLowerCase().trim();
		if (!q) return matchesStatus;

		const bankName = getBloodBankName(item).toLowerCase();
		const matchesSearch =
			item.patientName?.toLowerCase().includes(q) ||
			item.hospitalName?.toLowerCase().includes(q) ||
			item.referenceId?.toLowerCase().includes(q) ||
			item._id?.toLowerCase().includes(q) ||
			item.contactNumber?.toLowerCase().includes(q) ||
			item.bloodGroupRequired?.toLowerCase().includes(q) ||
			bankName.includes(q);

		return matchesStatus && matchesSearch;
	});

	const handleStatusUpdate = async (id, status) => {
		try {
			await updateStatus({ id, status });
		} catch (err) {
			console.error(err);
		}
	};

	const renderActionButtons = (item) => {
		if (item.status === "Pending") {
			return (
				<div className="flex flex-wrap items-center justify-end gap-1.5">
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Cross matching")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Cross Match
					</button>
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Reserved")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Reserve
					</button>
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Fulfilled")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Mark Fulfilled
					</button>
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Rejected")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Reject
					</button>
				</div>
			);
		}

		if (item.status === "Cross matching") {
			return (
				<div className="flex flex-wrap items-center justify-end gap-1.5">
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Reserved")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Reserve
					</button>
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Fulfilled")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Mark Fulfilled
					</button>
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Rejected")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Reject
					</button>
				</div>
			);
		}

		if (item.status === "Reserved") {
			return (
				<div className="flex items-center justify-end gap-1.5">
					<button
						type="button"
						disabled={isUpdating}
						onClick={() => handleStatusUpdate(item._id, "Fulfilled")}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors">
						Mark Fulfilled
					</button>
				</div>
			);
		}

		return <span className="text-xs text-slate-400">Closed</span>;
	};

	const renderPrescriptionLink = (url) => {
		if (!url) {
			return <span className="text-xs text-slate-400">No Prescription</span>;
		}
		return (
			<a
				href={url}
				target="_blank"
				rel="noopener noreferrer"
				className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors shrink-0">
				View Prescription
			</a>
		);
	};

	return (
		<>
			<ToastContainer />

			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900">
						Blood Reservations
					</h2>
					<p className="text-sm text-slate-500">
						Review hospital/patient requests, run cross matching, reserve unit
						holds, and track fulfilled pickups.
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
							placeholder="Search by patient, hospital, ref ID, bank, or blood group..."
							className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
						/>
					</div>

					<div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
						{STATUS_OPTIONS.map((status) => (
							<button
								key={status}
								type="button"
								onClick={() => setStatusFilter(status)}
								className={`cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
									statusFilter === status ?
										"bg-rose-600 text-white"
									:	"bg-slate-100 text-slate-600 hover:bg-slate-200/70"
								}`}>
								{status}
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
						: filteredReservations.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No reservations match your filter.
							</div>
						:	filteredReservations.map((item) => {
								const units = item.unitsNeeded ?? 1;
								const bankName = getBloodBankName(item);

								return (
									<div
										key={`mobile-${item._id}`}
										className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
										<div className="flex items-start justify-between gap-2">
											<div className="min-w-0">
												<p className="text-xs font-mono text-slate-500 flex items-center gap-1">
													<FileText className="h-3.5 w-3.5 shrink-0" />
													{item.referenceId || item._id}
												</p>
												<p className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
													<User className="h-4 w-4 text-slate-400 shrink-0" />
													{item.patientName}
												</p>
												<a
													href={`tel:${item.contactNumber || ""}`}
													className="font-semibold text-rose-600 hover:underline mt-0.5 inline-flex items-center gap-1.5 text-xs">
													<Phone className="h-3.5 w-3.5 shrink-0" />
													{item.contactNumber || "N/A"}
												</a>
												<p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
													<Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
													<span>
														<strong>Hospital:</strong>{" "}
														{item.hospitalName || "N/A"}
													</span>
												</p>
											</div>
											{renderStatusBadge(item.status)}
										</div>

										<div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-slate-200/70">
											<span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md">
												<Droplet className="h-3.5 w-3.5 fill-rose-700 shrink-0" />
												{item.bloodGroupRequired || "N/A"} ➢ {units}{" "}
												{units > 1 ? "Units" : "Unit"}
											</span>
											{renderPrescriptionLink(item.doctorPrescriptionUrl)}
										</div>

										<div className="space-y-1 text-xs text-slate-600">
											<p className="flex items-center gap-1.5">
												<Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
												<span>
													<strong>Assigned Blood Bank:</strong> {bankName}
												</span>
											</p>
											<p className="flex items-center gap-1.5 text-slate-600">
												<Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
												<span>
													<strong>Registered on:</strong>{" "}
													{item.createdAt ?
														getDateTimeComponents(item.createdAt)
													:	"N/A"}
												</span>
											</p>
											<p className="flex items-center gap-1.5 text-rose-600">
												<Clock className="h-3.5 w-3.5 text-rose-600 shrink-0" />
												<span>
													<strong>Deadline:</strong>{" "}
													{item.reservationDeadline ?
														getDateTimeComponents(item.reservationDeadline)
													:	"N/A"}
												</span>
											</p>
										</div>

										<div className="pt-2 border-t border-slate-200/70 flex justify-end">
											{renderActionButtons(item)}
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
									<th className="py-3 px-4">Reference &amp; Patient</th>
									<th className="py-3 px-4">Blood Requirement &amp; Rx</th>
									<th className="py-3 px-4">Assigned Blood Bank</th>
									<th className="py-3 px-4">Timeline</th>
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
								: filteredReservations.length === 0 ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-slate-400">
											No reservations match your filter.
										</td>
									</tr>
								:	filteredReservations.map((item) => {
										const units = item.unitsNeeded ?? 1;
										const bankName = getBloodBankName(item);

										return (
											<tr
												key={`desktop-${item._id}`}
												className="hover:bg-slate-50/50 transition-colors">
												<td className="py-4 px-4 space-y-1">
													<p className="text-xs font-mono text-slate-500 flex items-center gap-1">
														<FileText className="h-3.5 w-3.5 shrink-0" />
														{item.referenceId || item._id}
													</p>
													<p className="font-semibold text-slate-900">
														{item.patientName}
													</p>
													<a
														href={`tel:${item.contactNumber || ""}`}
														className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline">
														<Phone className="h-3 w-3 shrink-0" />
														{item.contactNumber || "N/A"}
													</a>
													<p className="text-xs text-slate-500">
														<strong>Hospital:</strong>{" "}
														{item.hospitalName || "N/A"}
													</p>
												</td>
												<td className="py-4 px-4 space-y-2">
													<div>
														<span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
															<Droplet className="h-3.5 w-3.5 fill-rose-700" />
															{item.bloodGroupRequired || "N/A"} ➢ {units}{" "}
															{units > 1 ? "Units" : "Unit"}
														</span>
													</div>
													<div>
														{renderPrescriptionLink(item.doctorPrescriptionUrl)}
													</div>
												</td>
												<td className="py-4 px-4">
													<p className="font-medium text-slate-800">
														{bankName}
													</p>
												</td>
												<td className="py-4 px-4 text-xs space-y-1">
													<p className="text-slate-600 flex items-center gap-1.5">
														<Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
														<span>
															<strong>Registered on:</strong>{" "}
															{item.createdAt ?
																getDateTimeComponents(item.createdAt)
															:	"N/A"}
														</span>
													</p>
													<p className="text-rose-600 flex items-center gap-1.5">
														<Clock className="h-3.5 w-3.5 text-rose-500 shrink-0" />
														<span>
															<strong>Deadline:</strong>{" "}
															{item.reservationDeadline ?
																getDateTimeComponents(item.reservationDeadline)
															:	"N/A"}
														</span>
													</p>
												</td>
												<td className="py-4 px-4">
													{renderStatusBadge(item.status)}
												</td>
												<td className="py-4 px-4 text-right whitespace-nowrap">
													{renderActionButtons(item)}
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
