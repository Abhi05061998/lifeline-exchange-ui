import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SyncLoader } from "react-spinners";
import { ToastContainer, toast, Bounce } from "react-toastify";
import {
	Calendar,
	Plus,
	MapPin,
	Phone,
	Building2,
	Users,
	X,
	Pencil,
	Trash2,
} from "lucide-react";
import {
	fetchCamps,
	createCamp,
	updateCampById,
	deleteCampById,
} from "../../api/campsApi";
import formatDateForInput from "../utils/formatDateForInput";

export default function CampsEventsTab({ currentOfficial }) {
	const queryClient = useQueryClient();
	const isAdmin = currentOfficial?.role?.toLowerCase() === "admin";

	const { data: Camps, isLoading } = useQuery({
		queryKey: ["Camps"],
		queryFn: fetchCamps,
	});
	const {
		mutateAsync: CreateCamp,
		reset,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: (payload) => createCamp(payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["Camps"] });
			toast.success("Camp is created successfully!", {
				position: "top-right",
				autoClose: 3000,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Camp Creation Failed:", err);
			toast.error("Failed to create Camp.", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
		},
	});
	const {
		mutateAsync: UpdateCamp,
		reset: resetUpdateCamp,
		isPending: isUpdatingCamp,
		isError: isUpdateError,
		error: updateError,
	} = useMutation({
		mutationFn: ({ id, payload }) => updateCampById(id, payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["Camps"] });
			toast.success("Camp is updated successfully!", {
				position: "top-right",
				autoClose: 3000,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Camp Updation Failed:", err);
			toast.error("Failed to update Camp.", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
		},
	});
	const { mutateAsync: DeleteCamp, isPending: isDeleting } = useMutation({
		mutationFn: (id) => deleteCampById(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["Camps"] });
			toast.success("Camp deleted successfully!", {
				position: "top-right",
				autoClose: 3000,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Camp deletion Failed:", err);
			toast.error("Failed to delete Camp.", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
		},
	});
	const STATUS_OPTIONS = [
		"All",
		"Upcoming",
		"Ongoing",
		"Completed",
		"Cancelled",
	];
	const createEmptyFormData = () => ({
		campName: "",
		organizedBy: "",
		venue: "",
		date: "",
		organizerContactNumber: "",
		status: "Upcoming",
	});
	const extractCampsList = (raw) =>
		Array.isArray(raw) ? raw
		: Array.isArray(raw?.camps) ? raw.camps
		: Array.isArray(raw?.data) ? raw.data
		: [];

	const [camps, setCamps] = useState(() => extractCampsList(Camps));

	useEffect(() => {
		setCamps(extractCampsList(Camps));
	}, [Camps]);
	const [statusFilter, setStatusFilter] = useState("All");
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingCamp, setEditingCamp] = useState(null);
	const [formData, setFormData] = useState(createEmptyFormData);
	const clearMutationErrors = () => {
		reset();
		resetUpdateCamp();
	};
	const closeFormModal = () => {
		clearMutationErrors();
		setIsFormOpen(false);
		setEditingCamp(null);
	};
	const openCreateModal = () => {
		clearMutationErrors();
		setEditingCamp(null);
		setFormData(createEmptyFormData());
		setIsFormOpen(true);
	};
	const openEditModal = (camp) => {
		clearMutationErrors();
		setEditingCamp(camp);
		setFormData({
			campName: camp.campName || "",
			organizedBy: camp.organizedBy || "",
			venue: camp.venue || "",
			date: formatDateForInput(camp.date),
			organizerContactNumber: camp.organizerContactNumber || "",
			status: camp.status || "Upcoming",
		});
		setIsFormOpen(true);
	};
	const handleSaveCamp = async (e) => {
		e.preventDefault();

		const parsedDate = formData.date ? new Date(formData.date) : null;
		const isoDate =
			parsedDate && !Number.isNaN(parsedDate.getTime()) ?
				parsedDate.toISOString()
			:	null;

		const payload = {
			campName: formData.campName.trim(),
			organizedBy: formData.organizedBy.trim(),
			venue: formData.venue.trim(),
			date: isoDate,
			organizerContactNumber: formData.organizerContactNumber.trim(),
			status: formData.status || "Upcoming",
		};

		if (editingCamp) {
			try {
				await UpdateCamp({
					id: editingCamp._id,
					payload,
				});
				closeFormModal();
			} catch (err) {
				console.error(err);
			}
			return;
		}

		try {
			const created = await CreateCamp(payload);
			const newCamp = created?.camp || created?.data || { ...payload };
			setCamps((prev) => [newCamp, ...prev]);
			setFormData(createEmptyFormData());
			closeFormModal();
		} catch (err) {
			console.error(err);
		}
	};

	const handleDeleteCamp = async (id) => {
		if (!isAdmin) return;

		try {
			const confirm = window.confirm("Are you sure to delete this camp?");
			if (confirm) {
				await DeleteCamp(id);
			}
		} catch (error) {
			console.error(error);
		}
	};

	const statusStyles = {
		Upcoming: "bg-blue-50 text-blue-700 border-blue-200",
		Ongoing: "bg-amber-50 text-amber-700 border-amber-200",
		Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
		Cancelled: "bg-red-100 text-red-600 border-red-200",
	};

	const filteredCamps =
		statusFilter === "All" ? camps : (
			camps.filter((camp) => camp.status === statusFilter)
		);

	const isCampLocked = (status) => ["Cancelled", "Completed"].includes(status);

	const formatCampDate = (dateValue) =>
		new Date(dateValue).toLocaleDateString("en-IN", {
			day: "2-digit",
			month: "short",
			year: "numeric",
		});

	return (
		<>
			<ToastContainer />
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Camp & Event Management
					</h2>
					<p className="text-sm text-slate-500">
						Schedule blood donation drives, manage camp venues and dates, and
						track event status across locations.{" "}
					</p>
				</div>
			</header>
			<div className="space-y-6">
				{/* Filter Pills & Create Camp CTA */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
					<div className="flex flex-wrap items-center gap-2">
						{STATUS_OPTIONS.map((status) => (
							<button
								key={status}
								type="button"
								onClick={() => setStatusFilter(status)}
								className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
									statusFilter === status ?
										"bg-rose-600 text-white"
									:	"bg-slate-100 text-slate-600 hover:bg-slate-200/70"
								}`}>
								{status}
							</button>
						))}
					</div>

					<button
						type="button"
						onClick={openCreateModal}
						className="cursor-pointer inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
						<Plus className="h-4 w-4" />
						Create Camp
					</button>
				</div>

				{/* Camps List (Mobile Cards + Desktop Table) */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					{/* Mobile Stacked Cards */}
					<div className="space-y-4 md:hidden">
						{isLoading ?
							<div className="flex items-center justify-center py-8 w-full">
								<SyncLoader
									color="green"
									size={8}
								/>
							</div>
						: filteredCamps?.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No camps found under "{statusFilter}".
							</div>
						:	filteredCamps?.map((camp) => {
								const locked = isCampLocked(camp.status);

								return (
									<div
										key={`mobile-${camp._id}`}
										className="rounded-xl border border-slate-200 p-4 space-y-3.5 bg-slate-50/40">
										<div className="flex items-start justify-between gap-3">
											<div className="min-w-0">
												<p className="font-semibold text-slate-900 wrap-break-word">
													{camp.campName}
												</p>
												<div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
													<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
													<span className="wrap-break-word">{camp.venue}</span>
												</div>
											</div>
											<div className="flex items-center gap-2 shrink-0">
												<button
													type="button"
													disabled={locked}
													onClick={() => openEditModal(camp)}
													className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors ${
														locked ?
															"bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
														:	"cursor-pointer text-blue-600 bg-blue-50 hover:bg-blue-100"
													}`}>
													<Pencil className="h-3.5 w-3.5" />
													Edit
												</button>
												{isAdmin && (
													<button
														type="button"
														disabled={isDeleting}
														onClick={() => handleDeleteCamp(camp._id)}
														aria-label={`Delete ${camp.campName}`}
														className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors">
														<Trash2 className="h-3.5 w-3.5" />
														Delete
													</button>
												)}
											</div>
										</div>

										<div className="space-y-1.5 text-sm text-slate-600">
											<div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
												<Building2 className="h-3.5 w-3.5 text-rose-500 shrink-0" />
												<span className="wrap-break-word">
													{camp.organizedBy}
												</span>
											</div>
											<div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
												<span className="font-medium text-slate-800">
													{formatCampDate(camp.date)}
												</span>
												<a
													href={`tel:${camp.organizerContactNumber}`}
													className="inline-flex items-center gap-1 text-rose-600 font-medium hover:underline">
													<Phone className="h-3.5 w-3.5 shrink-0" />
													{camp.organizerContactNumber}
												</a>
											</div>
										</div>

										<div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
											<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
												<Users className="h-3.5 w-3.5 text-slate-500" />
												{camp.totalDonors ?? 0}{" "}
												{(camp.totalDonors ?? 0) === 1 ? "Donor" : "Donors"}
											</span>
											<span
												className={`px-3 py-1 rounded-full text-xs font-semibold border ${
													statusStyles[camp.status] ||
													"bg-slate-100 text-slate-700 border-slate-200"
												}`}>
												{camp.status}
											</span>
										</div>
									</div>
								);
							})
						}
					</div>

					{/* Desktop Fixed Table */}
					<div className="hidden md:block w-full max-w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left table-fixed border-collapse min-w-180">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4 w-[24%]">Camp &amp; Venue</th>
									<th className="py-3 px-4 w-[20%]">Organized By</th>
									<th className="py-3 px-4 w-[18%]">Date &amp; Contact</th>
									<th className="py-3 px-4 w-[11%]">Donors</th>
									<th className="py-3 px-4 w-[13%]">Lifecycle Status</th>
									<th className="py-3 px-4 w-[14%] text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{isLoading ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-slate-400">
											<div className="flex items-center justify-center w-full">
												<SyncLoader
													color="green"
													size={8}
												/>
											</div>
										</td>
									</tr>
								: filteredCamps?.length === 0 ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-slate-400">
											No camps found under "{statusFilter}".
										</td>
									</tr>
								:	filteredCamps?.map((camp) => {
										const locked = isCampLocked(camp.status);

										return (
											<tr
												key={`desktop-${camp._id}`}
												className="hover:bg-slate-50/50 transition-colors">
												<td className="py-4 px-4 space-y-1 wrap-break-word">
													<p className="font-semibold text-slate-900">
														{camp.campName}
													</p>
													<div className="flex items-start gap-1 text-xs text-slate-500">
														<MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400 mt-0.5" />
														<span className="min-w-0">{camp.venue}</span>
													</div>
												</td>

												<td className="py-4 px-4 text-slate-700 wrap-break-word">
													<div className="flex items-center gap-1.5 text-xs font-medium">
														<Building2 className="h-3.5 w-3.5 text-rose-500 shrink-0" />
														<span className="min-w-0">{camp.organizedBy}</span>
													</div>
												</td>

												<td className="py-4 px-4 space-y-1">
													<p className="text-slate-800 font-medium text-xs whitespace-nowrap">
														{formatCampDate(camp.date)}
													</p>
													<a
														href={`tel:${camp.organizerContactNumber}`}
														className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
														<Phone className="h-3 w-3 shrink-0" />
														<span className="truncate">
															{camp.organizerContactNumber}
														</span>
													</a>
												</td>

												<td className="py-4 px-4 whitespace-nowrap">
													<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
														<Users className="h-3.5 w-3.5 text-slate-500" />
														{camp.totalDonors ?? 0}
													</span>
												</td>

												<td className="py-4 px-4 whitespace-nowrap">
													<span
														className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${
															statusStyles[camp.status] ||
															"bg-slate-100 text-slate-700 border-slate-200"
														}`}>
														{camp.status}
													</span>
												</td>

												<td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
													<button
														type="button"
														disabled={locked}
														onClick={() => openEditModal(camp)}
														className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors ${
															locked ?
																"bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
															:	"cursor-pointer text-blue-600 bg-blue-50 hover:bg-blue-100"
														}`}>
														<Pencil className="h-3.5 w-3.5" />
														Edit
													</button>
													{isAdmin && (
														<button
															type="button"
															disabled={isDeleting}
															onClick={() => handleDeleteCamp(camp._id)}
															className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors">
															<Trash2 className="h-3.5 w-3.5" />
															Delete
														</button>
													)}
												</td>
											</tr>
										);
									})
								}
							</tbody>
						</table>
					</div>
				</div>

				{/* Create / Edit Camp Modal */}
				{isFormOpen && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<Calendar className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										{editingCamp ?
											"Edit Camp"
										:	"Schedule New Blood Donation Camp"}
									</h3>
								</div>
								<button
									type="button"
									onClick={closeFormModal}
									className="text-slate-400 hover:text-slate-600">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleSaveCamp}
								className="space-y-4">
								{isError && (
									<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
										⚠️{" "}
										{error?.response?.data?.message ||
											error?.message ||
											"Something went wrong. Please try again."}
									</div>
								)}
								{isUpdateError && (
									<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
										⚠️{" "}
										{updateError?.response?.data?.message ||
											updateError?.message ||
											"Something went wrong. Please try again."}
									</div>
								)}
								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Camp Name
									</label>
									<input
										required
										type="text"
										value={formData.campName}
										onChange={(e) =>
											setFormData({ ...formData, campName: e.target.value })
										}
										placeholder="e.g. Winter Blood Donation Drive"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Organized By
									</label>
									<input
										required
										type="text"
										value={formData.organizedBy}
										onChange={(e) =>
											setFormData({ ...formData, organizedBy: e.target.value })
										}
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Camp Status
										</label>
										<select
											value={formData.status}
											disabled={!editingCamp}
											onChange={(e) =>
												setFormData({ ...formData, status: e.target.value })
											}
											className={`w-full ${editingCamp && "cursor-pointer"} px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-rose-500 ${
												statusStyles[formData.status] ||
												"bg-slate-100 text-slate-700 border-slate-200"
											} ${!editingCamp ? "appearance-none" : ""}`}>
											<option value="Upcoming">Upcoming</option>
											{editingCamp && (
												<>
													<option value="Ongoing">Ongoing</option>
													<option value="Completed">Completed</option>
													<option value="Cancelled">Cancelled</option>
												</>
											)}
										</select>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Venue / Location
										</label>
										<input
											required
											type="text"
											value={formData.venue}
											onChange={(e) =>
												setFormData({ ...formData, venue: e.target.value })
											}
											placeholder="Community Center"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Camp Date
										</label>
										<input
											required
											type="date"
											value={formData.date}
											onChange={(e) =>
												setFormData({
													...formData,
													date: e.target.value,
												})
											}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Organizer Contact Number
										</label>
										<input
											required
											type="tel"
											value={formData.organizerContactNumber}
											onChange={(e) => {
												const onlyDigits = e.target.value.replace(/\D/g, "");
												setFormData({
													...formData,
													organizerContactNumber: onlyDigits,
												});
											}}
											maxLength={10}
											minLength={10}
											placeholder="9831000000"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										onClick={closeFormModal}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
										Cancel
									</button>
									<button
										type="submit"
										disabled={isPending || isUpdatingCamp}
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white">
										{isPending || isUpdatingCamp ?
											<SyncLoader
												color="white"
												size={8}
											/>
										: editingCamp ?
											"Save Changes"
										:	"Create Camp"}
									</button>
								</div>
							</form>
						</div>
					</div>
				)}
			</div>
		</>
	);
}
