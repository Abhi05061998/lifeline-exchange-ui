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
import { fetchCamps, updateCampById } from "../../api/campsApi";

export default function CampsEventsTab() {
	const queryClient = useQueryClient();
	const { data: Camps, isLoading } = useQuery({
		queryKey: ["Camps"],
		queryFn: fetchCamps,
	});
	const {
		mutateAsync: updateStatus,
		isPending: isUpdatingStatus,
		isError,
		error,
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
	if (Camps) console.log(Camps);
	const STATUS_OPTIONS = [
		"All",
		"Upcoming",
		"Ongoing",
		"Completed",
		"Cancelled",
	];
	const [camps, setCamps] = useState();
	useEffect(() => {
		setCamps(Camps);
	}, [Camps]);
	const [statusFilter, setStatusFilter] = useState("All");
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [newCamp, setNewCamp] = useState({
		title: "",
		bloodBankName: "Central City Blood Bank",
		city: "",
		location: "",
		date: "",
		organizerPhone: "",
		status: "Upcoming",
	});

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

	const handleCreateCamp = (e) => {
		e.preventDefault();
		const created = {
			_id: `camp_${Date.now()}`,
			...newCamp,
			registeredCount: 0,
		};
		setCamps((prev) => [created, ...prev]);
		setNewCamp({
			title: "",
			bloodBankName: "Central City Blood Bank",
			city: "",
			location: "",
			date: "",
			organizerPhone: "",
			status: "Upcoming",
		});
		setIsCreateOpen(false);
	};

	const handleStatusChange = (campId, nextStatus) => {
		setCamps((prev) =>
			prev.map((c) => (c._id === campId ? { ...c, status: nextStatus } : c)),
		);
	};

	return (
		<>
			<ToastContainer />
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Camp & Event Management
					</h2>
					<p className="text-sm text-slate-500">
						Manage official institutions, inventory, and network participants.
					</p>
				</div>
			</header>
			<div className="space-y-6">
				{/* Filter Pills & Create Camp CTA */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
					<div className="flex flex-wrap items-center gap-2">
						{STATUS_OPTIONS.map((status) => (
							<button
								key={status}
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
						onClick={() => setIsCreateOpen(true)}
						className="cursor-pointer inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
						<Plus className="h-4 w-4" />
						Create Camp
					</button>
				</div>

				{/* Camps Table */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					<div className="w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-190">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Camp &amp; Venue</th>
									<th className="py-3 px-4">Organized By</th>
									<th className="py-3 px-4">Date &amp; Contact</th>
									<th className="py-3 px-4">Donors</th>
									<th className="py-3 px-4">Lifecycle Status</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{filteredCamps?.length === 0 ?
									<tr>
										<td
											colSpan="5"
											className="py-8 text-center text-slate-400">
											No camps found under "{statusFilter}".
										</td>
									</tr>
								:	filteredCamps?.map((camp) => (
										<tr
											key={camp._id}
											className="hover:bg-slate-50/50 transition-colors">
											<td className="py-4 px-4 space-y-1">
												<p className="font-semibold text-slate-900">
													{camp.campName}
												</p>
												<div className="flex items-center gap-1 text-xs text-slate-500">
													<MapPin className="h-3 w-3 shrink-0 text-slate-400" />
													<span>{camp.venue}</span>
												</div>
											</td>

											<td className="py-4 px-4 text-slate-700">
												<div className="flex items-center gap-1.5 text-xs font-medium">
													<Building2 className="h-3.5 w-3.5 text-rose-500 shrink-0" />
													<span>{camp.organizedBy}</span>
												</div>
											</td>

											<td className="py-4 px-4 space-y-1 whitespace-nowrap">
												<p className="text-slate-800 font-medium text-xs">
													{new Date(camp.date).toLocaleDateString("en-IN", {
														day: "numeric",
														month: "short",
														year: "numeric",
														day: "2-digit",
													})}
												</p>
												<a
													href={`tel:${camp.organizerPhone}`}
													className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
													<Phone className="h-3 w-3" />
													{camp.organizerContactNumber}
												</a>
											</td>

											<td className="py-4 px-4 whitespace-nowrap">
												<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
													<Users className="h-3.5 w-3.5 text-slate-500" />
													{camp.registeredCount}
												</span>
											</td>

											<td className="py-4 px-4 whitespace-nowrap">
												<button
													className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-semibold border focus:outline-none ${
														statusStyles[camp.status] ||
														"bg-slate-100 text-slate-700 border-slate-200"
													}`}>
													{camp.status}
												</button>
												{/* <select
													value={camp.status}
													disabled={["Cancelled", "Completed"].includes(
														camp.status,
													)}
													onChange={(e) =>
														handleStatusChange(camp._id, e.target.value)
													}
													className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-semibold border focus:outline-none ${
														statusStyles[camp.status] ||
														"bg-slate-100 text-slate-700 border-slate-200"
													} ${["Cancelled", "Completed"].includes(camp.status) ? "appearance-none" : ""}`}>
													<option value="Upcoming">Upcoming</option>
													<option value="Ongoing">Ongoing</option>
													<option value="Completed">Completed</option>
													<option value="Cancelled">Cancelled</option>
												</select> */}
											</td>
											<td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
												<button
													type="button"
													disabled={["Cancelled", "Completed"].includes(
														camp.status,
													)}
													onClick={() => openEditModal(bank)}
													className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors">
													<Pencil className="h-3.5 w-3.5" />
													Edit
												</button>
												{/* <button
													type="button"
													disabled={isDeleting}
													onClick={() => handleDeleteBank(bank._id)}
													className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors">
													<Trash2 className="h-3.5 w-3.5" />
												</button> */}
											</td>
										</tr>
									))
								}
							</tbody>
						</table>
					</div>
				</div>

				{/* Create Camp Modal */}
				{isCreateOpen && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<Calendar className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										Schedule Donation Camp
									</h3>
								</div>
								<button
									onClick={() => setIsCreateOpen(false)}
									className="text-slate-400 hover:text-slate-600">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleCreateCamp}
								className="space-y-4">
								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Camp Title
									</label>
									<input
										required
										type="text"
										value={newCamp.title}
										onChange={(e) =>
											setNewCamp({ ...newCamp, title: e.target.value })
										}
										placeholder="e.g. Winter Blood Donation Drive"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Hosting Blood Bank
									</label>
									<input
										required
										type="text"
										value={newCamp.bloodBankName}
										onChange={(e) =>
											setNewCamp({ ...newCamp, bloodBankName: e.target.value })
										}
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											City
										</label>
										<input
											required
											type="text"
											value={newCamp.city}
											onChange={(e) =>
												setNewCamp({ ...newCamp, city: e.target.value })
											}
											placeholder="Kolkata"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Venue / Location
										</label>
										<input
											required
											type="text"
											value={newCamp.location}
											onChange={(e) =>
												setNewCamp({ ...newCamp, location: e.target.value })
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
											value={newCamp.date}
											onChange={(e) =>
												setNewCamp({ ...newCamp, date: e.target.value })
											}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Organizer Phone
										</label>
										<input
											required
											type="tel"
											value={newCamp.organizerPhone}
											onChange={(e) =>
												setNewCamp({
													...newCamp,
													organizerPhone: e.target.value,
												})
											}
											placeholder="9831000000"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										onClick={() => setIsCreateOpen(false)}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
										Cancel
									</button>
									<button
										type="submit"
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white">
										Publish Camp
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
