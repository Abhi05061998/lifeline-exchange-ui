import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import {
	Search,
	User,
	Phone,
	Droplet,
	CalendarDays,
	MapPin,
	Clock,
	UserCheck,
	CheckCircle2,
	Hourglass,
	XCircle,
} from "lucide-react";

// Replace these mock functions with your actual API calls in ../../api/campRegistrationApi
const mockFetchCampRegistrations = async () => [
	{
		_id: "reg_201",
		donorName: "Rohan Chakraborty",
		bloodGroup: "A+",
		contactNumber: "9830112233",
		campTitle: "Maniktala Community Blood Drive",
		campVenue: "Maniktala Civic Hall, Kolkata",
		slotTime: "10:00 AM - 11:00 AM",
		status: "Registered",
	},
	{
		_id: "reg_202",
		donorName: "Ananya Mukherjee",
		bloodGroup: "O+",
		contactNumber: "9874099887",
		campTitle: "Salt Lake IT Park Donation Camp",
		campVenue: "Sector V Community Plaza, Kolkata",
		slotTime: "11:30 AM - 12:30 PM",
		status: "Checked In",
	},
	{
		_id: "reg_203",
		donorName: "Debashis Ghosh",
		bloodGroup: "AB-",
		contactNumber: "9051234567",
		campTitle: "Maniktala Community Blood Drive",
		campVenue: "Maniktala Civic Hall, Kolkata",
		slotTime: "09:00 AM - 10:00 AM",
		status: "Donated",
	},
];

const mockUpdateRegistrationStatus = async ({ id, status }) => ({ id, status });

export default function CampRegistrationTab() {
	const queryClient = useQueryClient();
	const STATUS_OPTIONS = [
		"All",
		"Registered",
		"Checked In",
		"Donated",
		"Cancelled",
	];

	const { data: allRegistrations, isLoading } = useQuery({
		queryKey: ["CampRegistrations"],
		queryFn: mockFetchCampRegistrations,
	});

	const [registrations, setRegistrations] = useState([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState("All");

	useEffect(() => {
		if (Array.isArray(allRegistrations)) {
			setRegistrations(allRegistrations);
		} else if (Array.isArray(allRegistrations?.data)) {
			setRegistrations(allRegistrations.data);
		}
	}, [allRegistrations]);

	const { mutateAsync: updateRegistration, isPending: isUpdating } =
		useMutation({
			mutationFn: ({ id, status }) =>
				mockUpdateRegistrationStatus({ id, status }),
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
				toast.error("Failed to update donor registration.", {
					position: "top-right",
					autoClose: 3500,
					theme: "light",
					transition: Bounce,
				});
			},
		});

	const filteredRegistrations = registrations.filter((reg) => {
		const matchesStatus = statusFilter === "All" || reg.status === statusFilter;
		const q = searchQuery.toLowerCase();
		const matchesSearch =
			reg.donorName?.toLowerCase().includes(q) ||
			reg.campTitle?.toLowerCase().includes(q) ||
			reg.bloodGroup?.toLowerCase().includes(q) ||
			reg.contactNumber?.includes(q);
		return matchesStatus && matchesSearch;
	});

	const renderStatusBadge = (status) => {
		switch (status) {
			case "Checked In":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
						<UserCheck className="h-3.5 w-3.5" />
						Checked In
					</span>
				);
			case "Donated":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
						<CheckCircle2 className="h-3.5 w-3.5" />
						Donated
					</span>
				);
			case "Cancelled":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
						<XCircle className="h-3.5 w-3.5" />
						Cancelled
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
						<Hourglass className="h-3.5 w-3.5" />
						Registered
					</span>
				);
		}
	};

	const renderActionButtons = (reg) => {
		if (reg.status === "Registered") {
			return (
				<div className="flex items-center justify-end gap-2">
					<button
						type="button"
						disabled={isUpdating}
						onClick={() =>
							updateRegistration({ id: reg._id, status: "Checked In" })
						}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors">
						Check In
					</button>
					<button
						type="button"
						disabled={isUpdating}
						onClick={() =>
							updateRegistration({ id: reg._id, status: "Cancelled" })
						}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors">
						Cancel
					</button>
				</div>
			);
		}

		if (reg.status === "Checked In") {
			return (
				<div className="flex items-center justify-end gap-2">
					<button
						type="button"
						disabled={isUpdating}
						onClick={() =>
							updateRegistration({ id: reg._id, status: "Donated" })
						}
						className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors">
						Confirm Donated
					</button>
				</div>
			);
		}

		return <span className="text-xs text-slate-400">Completed</span>;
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
							<div className="py-8 text-center text-sm text-slate-400">
								Loading registrations...
							</div>
						: filteredRegistrations.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No donor registrations match your filter.
							</div>
						:	filteredRegistrations.map((reg) => (
								<div
									key={`mobile-${reg._id}`}
									className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
									<div className="flex items-start justify-between gap-2">
										<div className="min-w-0">
											<p className="font-semibold text-slate-900 flex items-center gap-1.5">
												<User className="h-4 w-4 text-slate-400 shrink-0" />
												{reg.donorName}
											</p>
											<a
												href={`tel:${reg.contactNumber}`}
												className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline mt-0.5">
												<Phone className="h-3.5 w-3.5" />
												{reg.contactNumber}
											</a>
										</div>
										<div className="flex items-center gap-2 shrink-0">
											<span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-1 rounded-md">
												<Droplet className="h-3.5 w-3.5" />
												{reg.bloodGroup}
											</span>
											{renderStatusBadge(reg.status)}
										</div>
									</div>

									<div className="space-y-1 text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/70">
										<p className="font-medium text-slate-800 flex items-center gap-1.5">
											<CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" />
											{reg.campTitle}
										</p>
										<p className="flex items-center gap-1.5 text-slate-500">
											<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
											{reg.campVenue}
										</p>
										<p className="flex items-center gap-1.5 text-slate-500">
											<Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
											Slot: {reg.slotTime}
										</p>
									</div>

									<div className="pt-2 border-t border-slate-200/70 flex justify-end">
										{renderActionButtons(reg)}
									</div>
								</div>
							))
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
									<th className="py-3 px-4">Preferred Slot</th>
									<th className="py-3 px-4">Status</th>
									<th className="py-3 px-4 text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{isLoading ?
									<tr>
										<td
											colSpan="6"
											className="py-8 text-center text-slate-400">
											Loading registrations...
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
								:	filteredRegistrations.map((reg) => (
										<tr
											key={`desktop-${reg._id}`}
											className="hover:bg-slate-50/50 transition-colors">
											<td className="py-4 px-4 space-y-1">
												<p className="font-semibold text-slate-900">
													{reg.donorName}
												</p>
												<a
													href={`tel:${reg.contactNumber}`}
													className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
													<Phone className="h-3 w-3" />
													{reg.contactNumber}
												</a>
											</td>
											<td className="py-4 px-4">
												<span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
													<Droplet className="h-3.5 w-3.5" />
													{reg.bloodGroup}
												</span>
											</td>
											<td className="py-4 px-4 space-y-1">
												<p className="font-medium text-slate-800">
													{reg.campTitle}
												</p>
												<p className="text-xs text-slate-500 flex items-center gap-1">
													<MapPin className="h-3 w-3 text-slate-400" />
													{reg.campVenue}
												</p>
											</td>
											<td className="py-4 px-4 text-xs text-slate-600">
												<div className="inline-flex items-center gap-1.5">
													<Clock className="h-3.5 w-3.5 text-slate-400" />
													{reg.slotTime}
												</div>
											</td>
											<td className="py-4 px-4">
												{renderStatusBadge(reg.status)}
											</td>
											<td className="py-4 px-4 text-right whitespace-nowrap">
												{renderActionButtons(reg)}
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
