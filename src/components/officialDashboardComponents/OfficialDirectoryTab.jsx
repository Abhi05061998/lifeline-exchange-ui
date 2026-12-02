import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { SyncLoader } from "react-spinners";
import {
	ShieldCheck,
	Plus,
	Search,
	Phone,
	Mail,
	Calendar,
	Edit3,
	X,
	Eye,
	EyeOff,
} from "lucide-react";
import getDateTimeComponents from "../utils/getDateTimeComponents";
import {
	fetchAllOfficials,
	registerOfficialRequest,
	updateOfficialByIdRequest,
} from "../../api/officialApi";

const ROLE_OPTIONS = ["All", "admin", "volunteer", "doctor"];

const formatDateSafe = (value) => {
	if (!value) return "N/A";
	try {
		return getDateTimeComponents(value);
	} catch {
		const parsed = new Date(value);
		return Number.isNaN(parsed.getTime()) ? "N/A" : (
				parsed.toLocaleDateString("en-IN")
			);
	}
};

const renderRoleBadge = (role) => {
	const normalizedRole = role || "admin";
	switch (normalizedRole) {
		case "doctor":
			return (
				<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
					{normalizedRole}
				</span>
			);
		case "volunteer":
			return (
				<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 capitalize">
					{normalizedRole}
				</span>
			);
		case "admin":
		default:
			return (
				<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 capitalize">
					{normalizedRole}
				</span>
			);
	}
};

const EMPTY_CREATE_FORM = {
	fullName: "",
	email: "",
	phone: "",
	password: "",
	role: "admin",
};

const EMPTY_EDIT_FORM = {
	fullName: "",
	email: "",
	phone: "",
	role: "admin",
	password: "",
};

export default function OfficialDirectoryTab() {
	const queryClient = useQueryClient();

	const [searchQuery, setSearchQuery] = useState("");
	const [roleFilter, setRoleFilter] = useState("All");

	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	const [newOfficial, setNewOfficial] = useState(EMPTY_CREATE_FORM);
	const [showCreatePassword, setShowCreatePassword] = useState(false);

	const [editingOfficial, setEditingOfficial] = useState(null);
	const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
	const [showEditPassword, setShowEditPassword] = useState(false);

	const {
		data: officialResponse,
		isLoading,
		isError,
		error,
	} = useQuery({
		queryKey: ["Officials"],
		queryFn: fetchAllOfficials,
	});

	let officials = [];
	if (Array.isArray(officialResponse)) {
		officials = officialResponse;
	} else if (Array.isArray(officialResponse?.data)) {
		officials = officialResponse.data;
	} else if (Array.isArray(officialResponse?.officials)) {
		officials = officialResponse.officials;
	}

	const { mutate: createOfficial, isPending: isCreating } = useMutation({
		mutationFn: registerOfficialRequest,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["Officials"] });
			setNewOfficial(EMPTY_CREATE_FORM);
			setShowCreatePassword(false);
			setIsCreateModalOpen(false);
			toast.success("Official account provisioned successfully.", {
				position: "top-right",
				autoClose: 2500,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			toast.error(
				err?.response?.data?.message ||
					err?.response?.data?.error ||
					err?.message ||
					"Failed to create official.",
				{
					position: "top-right",
					autoClose: 3500,
					theme: "light",
					transition: Bounce,
				},
			);
		},
	});

	const { mutate: updateOfficial, isPending: isUpdating } = useMutation({
		mutationFn: updateOfficialByIdRequest,
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["Officials"] });
			if (variables?.id) {
				queryClient.invalidateQueries({ queryKey: ["Official", variables.id] });
			}
			setEditingOfficial(null);
			setEditForm(EMPTY_EDIT_FORM);
			setShowEditPassword(false);
			toast.success("Official updated successfully.", {
				position: "top-right",
				autoClose: 2500,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			toast.error(
				err?.response?.data?.message ||
					err?.response?.data?.error ||
					err?.message ||
					"Failed to update official.",
				{
					position: "top-right",
					autoClose: 3500,
					theme: "light",
					transition: Bounce,
				},
			);
		},
	});

	const q = searchQuery.toLowerCase().trim();

	const filteredOfficials = officials.filter((off) => {
		const currentRole = off.role || "admin";

		const matchesSearch =
			!q ||
			off.fullName?.toLowerCase().includes(q) ||
			off.email?.toLowerCase().includes(q) ||
			off.phone?.toLowerCase().includes(q) ||
			currentRole.toLowerCase().includes(q);

		const matchesRole = roleFilter === "All" || currentRole === roleFilter;

		return matchesSearch && matchesRole;
	});

	const handleCreateOfficial = (e) => {
		e.preventDefault();
		createOfficial({
			fullName: newOfficial.fullName.trim(),
			email: newOfficial.email.trim(),
			phone: newOfficial.phone.trim(),
			password: newOfficial.password,
			role: newOfficial.role || "admin",
		});
	};

	const handleOpenEditModal = (off) => {
		setEditingOfficial(off);
		setShowEditPassword(false);
		setEditForm({
			fullName: off.fullName || "",
			email: off.email || "",
			phone: off.phone || "",
			role: off.role || "admin",
			password: "",
		});
	};

	const handleUpdateOfficial = (e) => {
		e.preventDefault();
		if (!editingOfficial?._id) return;

		const payload = {
			fullName: editForm.fullName.trim(),
			email: editForm.email.trim(),
			phone: editForm.phone.trim(),
			role: editForm.role || "admin",
		};

		if (editForm.password.trim()) {
			payload.password = editForm.password;
		}

		updateOfficial({
			id: editingOfficial._id,
			payload,
		});
	};

	const isBusy = isCreating || isUpdating;

	return (
		<>
			<ToastContainer />

			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Official Directory
					</h2>
					<p className="text-sm text-slate-500">
						Manage official staff accounts, contact details, and assigned roles.
					</p>
				</div>
			</header>

			<div className="space-y-6">
				{/* Search & Role Filter Controls */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
					<div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
						<div className="relative flex-1 max-w-md">
							<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
							<input
								type="text"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Search by name, email, phone, or role..."
								className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
							/>
						</div>

						<select
							value={roleFilter}
							onChange={(e) => setRoleFilter(e.target.value)}
							className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium capitalize focus:outline-none focus:ring-2 focus:ring-rose-500">
							{ROLE_OPTIONS.map((role) => (
								<option
									key={role}
									value={role}
									className="capitalize">
									{role === "All" ? "All Roles" : role}
								</option>
							))}
						</select>
					</div>

					<button
						type="button"
						onClick={() => {
							setShowCreatePassword(false);
							setIsCreateModalOpen(true);
						}}
						className="cursor-pointer inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm shrink-0">
						<Plus className="h-4 w-4" />
						Provision Official
					</button>
				</div>

				{/* Officials Container */}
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
								{error?.response?.data?.message ||
									error?.message ||
									"Failed to load official accounts."}
							</div>
						: filteredOfficials.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No official accounts match the current filters.
							</div>
						:	filteredOfficials.map((off) => (
								<div
									key={`mobile-${off._id}`}
									className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
									<div className="flex items-start justify-between gap-2">
										<div className="min-w-0 space-y-1">
											<p className="font-semibold text-slate-900">
												{off.fullName}
											</p>
											{off.email && (
												<div className="flex items-center gap-1 text-xs text-slate-600">
													<Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
													<span className="truncate">{off.email}</span>
												</div>
											)}
											<a
												href={`tel:${off.phone || ""}`}
												className="inline-flex items-center gap-1 text-xs text-rose-600 font-medium hover:underline">
												<Phone className="h-3.5 w-3.5 shrink-0" />
												{off.phone || "N/A"}
											</a>
										</div>

										{renderRoleBadge(off.role)}
									</div>

									<div className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/70">
										<p className="flex items-center gap-1.5">
											<Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
											<span>
												<strong>Created:</strong>{" "}
												{formatDateSafe(off.createdAt)}
											</span>
										</p>
									</div>

									<div className="pt-2 border-t border-slate-200/70 flex items-center justify-end">
										<button
											type="button"
											disabled={isBusy}
											onClick={() => handleOpenEditModal(off)}
											className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50">
											<Edit3 className="h-3.5 w-3.5 text-rose-600" />
											Edit
										</button>
									</div>
								</div>
							))
						}
					</div>

					{/* Desktop Table */}
					<div className="hidden md:block w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-175">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Official</th>
									<th className="py-3 px-4">Contact</th>
									<th className="py-3 px-4">Role</th>
									<th className="py-3 px-4">Created On</th>
									<th className="py-3 px-4 text-right">Admin Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{isLoading ?
									<tr>
										<td
											colSpan={5}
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
											colSpan={5}
											className="py-8 text-center text-rose-600">
											{error?.response?.data?.message ||
												error?.message ||
												"Failed to load official accounts."}
										</td>
									</tr>
								: filteredOfficials.length === 0 ?
									<tr>
										<td
											colSpan={5}
											className="py-8 text-center text-slate-400">
											No official accounts match the current filters.
										</td>
									</tr>
								:	filteredOfficials.map((off) => (
										<tr
											key={`desktop-${off._id}`}
											className="hover:bg-slate-50/50 transition-colors">
											<td className="py-4 px-4 space-y-0.5">
												<p className="font-semibold text-slate-900">
													{off.fullName}
												</p>
												<p className="text-xs text-slate-500">{off.email}</p>
											</td>

											<td className="py-4 px-4">
												<a
													href={`tel:${off.phone || ""}`}
													className="inline-flex items-center gap-1.5 text-xs text-rose-600 font-medium hover:underline">
													<Phone className="h-3.5 w-3.5 shrink-0" />
													{off.phone || "N/A"}
												</a>
											</td>

											<td className="py-4 px-4 whitespace-nowrap">
												{renderRoleBadge(off.role)}
											</td>

											<td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
												{formatDateSafe(off.createdAt)}
											</td>

											<td className="py-4 px-4 text-right whitespace-nowrap">
												<button
													type="button"
													disabled={isBusy}
													onClick={() => handleOpenEditModal(off)}
													className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50">
													<Edit3 className="h-3.5 w-3.5 text-rose-600" />
													Edit
												</button>
											</td>
										</tr>
									))
								}
							</tbody>
						</table>
					</div>
				</div>

				{/* Provision Official Account Modal */}
				{isCreateModalOpen && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5 max-h-[90vh] overflow-y-auto">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<ShieldCheck className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										Provision Official Account
									</h3>
								</div>
								<button
									type="button"
									onClick={() => {
										setShowCreatePassword(false);
										setIsCreateModalOpen(false);
									}}
									className="text-slate-400 hover:text-slate-600 cursor-pointer">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleCreateOfficial}
								className="space-y-4">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Full Name
										</label>
										<input
											required
											type="text"
											disabled={isCreating}
											value={newOfficial.fullName}
											onChange={(e) =>
												setNewOfficial({
													...newOfficial,
													fullName: e.target.value,
												})
											}
											placeholder="Dr. Rajesh Verma"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Email Address
										</label>
										<input
											required
											type="email"
											disabled={isCreating}
											value={newOfficial.email}
											onChange={(e) =>
												setNewOfficial({
													...newOfficial,
													email: e.target.value,
												})
											}
											placeholder="rajesh.verma@lifeline.org"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
									</div>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Contact Phone (10 digits)
										</label>
										<input
											required
											type="tel"
											maxLength={10}
											minLength={10}
											pattern="\d{10}"
											disabled={isCreating}
											value={newOfficial.phone}
											onChange={(e) => {
												const onlyDigits = e.target.value.replace(/\D/g, "");
												setNewOfficial({
													...newOfficial,
													phone: onlyDigits,
												});
											}}
											placeholder="9831000000"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Role
										</label>
										<select
											disabled={isCreating}
											value={newOfficial.role}
											onChange={(e) =>
												setNewOfficial({ ...newOfficial, role: e.target.value })
											}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50">
											<option value="admin">Admin</option>
											<option value="volunteer">Volunteer</option>
											<option value="doctor">Doctor</option>
										</select>
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Initial Password (min 6 chars)
									</label>
									<div className="relative">
										<input
											required
											type={showCreatePassword ? "text" : "password"}
											minLength={6}
											disabled={isCreating}
											value={newOfficial.password}
											onChange={(e) =>
												setNewOfficial({
													...newOfficial,
													password: e.target.value,
												})
											}
											placeholder="Minimum 6 characters"
											className="w-full pl-3.5 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
										<button
											type="button"
											disabled={isCreating}
											onClick={() => setShowCreatePassword((prev) => !prev)}
											aria-label={
												showCreatePassword ? "Hide password" : "Show password"
											}
											className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50">
											{showCreatePassword ?
												<EyeOff className="h-4 w-4" />
											:	<Eye className="h-4 w-4" />}
										</button>
									</div>
								</div>

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										disabled={isCreating}
										onClick={() => {
											setShowCreatePassword(false);
											setIsCreateModalOpen(false);
										}}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-50">
										Cancel
									</button>
									<button
										type="submit"
										disabled={isCreating}
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50">
										{isCreating ? "Creating..." : "Create Official"}
									</button>
								</div>
							</form>
						</div>
					</div>
				)}

				{/* Edit Official Account Modal */}
				{editingOfficial && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5 max-h-[90vh] overflow-y-auto">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<Edit3 className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										Edit Official Account
									</h3>
								</div>
								<button
									type="button"
									onClick={() => {
										setShowEditPassword(false);
										setEditingOfficial(null);
									}}
									className="text-slate-400 hover:text-slate-600 cursor-pointer">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleUpdateOfficial}
								className="space-y-4">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Full Name
										</label>
										<input
											required
											type="text"
											disabled={isUpdating}
											value={editForm.fullName}
											onChange={(e) =>
												setEditForm({
													...editForm,
													fullName: e.target.value,
												})
											}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Email Address
										</label>
										<input
											required
											type="email"
											disabled={isUpdating}
											value={editForm.email}
											onChange={(e) =>
												setEditForm({
													...editForm,
													email: e.target.value,
												})
											}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
									</div>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Contact Phone (10 digits)
										</label>
										<input
											required
											type="tel"
											maxLength={10}
											minLength={10}
											pattern="\d{10}"
											disabled={isUpdating}
											value={editForm.phone}
											onChange={(e) => {
												const onlyDigits = e.target.value.replace(/\D/g, "");
												setEditForm({
													...editForm,
													phone: onlyDigits,
												});
											}}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Role
										</label>
										<select
											disabled={isUpdating}
											value={editForm.role}
											onChange={(e) =>
												setEditForm({ ...editForm, role: e.target.value })
											}
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50">
											<option value="admin">Admin</option>
											<option value="volunteer">Volunteer</option>
											<option value="doctor">Doctor</option>
										</select>
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										New Password (optional — leave blank to keep current)
									</label>
									<div className="relative">
										<input
											type={showEditPassword ? "text" : "password"}
											minLength={6}
											disabled={isUpdating}
											value={editForm.password}
											onChange={(e) =>
												setEditForm({
													...editForm,
													password: e.target.value,
												})
											}
											placeholder="Minimum 6 characters"
											className="w-full pl-3.5 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
										<button
											type="button"
											disabled={isUpdating}
											onClick={() => setShowEditPassword((prev) => !prev)}
											aria-label={
												showEditPassword ? "Hide password" : "Show password"
											}
											className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50">
											{showEditPassword ?
												<EyeOff className="h-4 w-4" />
											:	<Eye className="h-4 w-4" />}
										</button>
									</div>
								</div>

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										disabled={isUpdating}
										onClick={() => {
											setShowEditPassword(false);
											setEditingOfficial(null);
										}}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-50">
										Cancel
									</button>
									<button
										type="submit"
										disabled={isUpdating}
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50">
										{isUpdating ? "Saving..." : "Save Changes"}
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
