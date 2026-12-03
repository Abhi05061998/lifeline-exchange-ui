import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SyncLoader } from "react-spinners";
import { ToastContainer, toast, Bounce } from "react-toastify";
import {
	Building2,
	Plus,
	Search,
	MapPin,
	Phone,
	Pencil,
	Trash2,
	X,
} from "lucide-react";
import {
	createBloodBank,
	fetchAllBloodBanks,
	deleteBloodBank,
	updateBloodBank,
} from "../../api/bloodBankApi";

export default function BloodBanksTab({ currentOfficial }) {
	const queryClient = useQueryClient();
	const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

	// TODO: Uncomment when official authentication is enabled
	// const isAdmin = currentOfficial?.role === "admin";
	const isAdmin = true;

	const createEmptyInventory = () => ({
		"A+": 0,
		"A-": 0,
		"B+": 0,
		"B-": 0,
		"O+": 0,
		"O-": 0,
		"AB+": 0,
		"AB-": 0,
	});

	const createEmptyFormData = () => ({
		name: "",
		licenseNumber: "",
		city: "",
		address: "",
		state: "",
		contactNumber: "",
		mapLocation: "",
		inventory: createEmptyInventory(),
	});

	const [formData, setFormData] = useState(createEmptyFormData);

	const { data: AllBloodBanks, isLoading: gettingBloodBanks } = useQuery({
		queryKey: ["BloodBanks"],
		queryFn: fetchAllBloodBanks,
	});

	const {
		mutateAsync: CreateBloodBank,
		reset,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: (payload) => createBloodBank(payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["BloodBanks"] });
			toast.success("Blood Bank created successfully!", {
				position: "top-right",
				autoClose: 3000,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Blood Bank creation Failed:", err);
			toast.error("Failed to create Blood Bank.", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
		},
	});

	const { mutateAsync: DeleteBloodBank, isPending: isDeleting } = useMutation({
		mutationFn: (id) => deleteBloodBank(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["BloodBanks"] });
			toast.success("Blood Bank deleted successfully!", {
				position: "top-right",
				autoClose: 3000,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Blood Bank deletion Failed:", err);
			toast.error("Failed to delete Blood Bank.", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
		},
	});

	const {
		mutateAsync: UpdateBloodBank,
		reset: resetUpdateBloodBank,
		isPending: isUpdating,
		isError: isUpdateError,
		error: updateError,
	} = useMutation({
		mutationFn: ({ id, payload }) => updateBloodBank(id, payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["BloodBanks"] });
			toast.success("Blood Bank is updated successfully!", {
				position: "top-right",
				autoClose: 3000,
				theme: "light",
				transition: Bounce,
			});
		},
		onError: (err) => {
			console.error("Blood Bank Updation Failed:", err);
			toast.error("Failed to update Blood Bank.", {
				position: "top-right",
				autoClose: 4000,
				theme: "light",
				transition: Bounce,
			});
		},
	});

	const [bloodBanks, setBloodBanks] = useState([]);

	useEffect(() => {
		if (Array.isArray(AllBloodBanks)) {
			setBloodBanks(AllBloodBanks);
		} else if (Array.isArray(AllBloodBanks?.bloodBanks)) {
			setBloodBanks(AllBloodBanks.bloodBanks);
		} else if (Array.isArray(AllBloodBanks?.data)) {
			setBloodBanks(AllBloodBanks.data);
		}
	}, [AllBloodBanks]);

	const [searchQuery, setSearchQuery] = useState("");
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingBank, setEditingBank] = useState(null);

	const filteredBanks = (Array.isArray(bloodBanks) ? bloodBanks : []).filter(
		(bank) =>
			bank.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			bank.licenseNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			bank.city?.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const clearMutationErrors = () => {
		reset();
		resetUpdateBloodBank();
	};

	const openCreateModal = () => {
		clearMutationErrors();
		setEditingBank(null);
		setFormData(createEmptyFormData());
		setIsFormOpen(true);
	};

	const openEditModal = (bank) => {
		// TODO: Uncomment when official authentication is enabled
		// if (!isAdmin) return;

		clearMutationErrors();
		setEditingBank(bank);
		setFormData({
			name: bank.name || "",
			licenseNumber: bank.licenseNumber || "",
			city: bank.city || "",
			address: bank.address || "",
			state: bank.state || "",
			contactNumber: bank.contactNumber || "",
			mapLocation: bank.mapLocation || "",
			inventory: {
				...createEmptyInventory(),
				...(bank.inventory || {}),
			},
		});
		setIsFormOpen(true);
	};

	const handleInventoryChange = (bloodGroup, rawValue) => {
		const sanitizedUnits = Math.max(0, Number(rawValue) || 0);
		setFormData((prev) => ({
			...prev,
			inventory: {
				...prev.inventory,
				[bloodGroup]: sanitizedUnits,
			},
		}));
	};

	const handleSaveBank = async (e) => {
		e.preventDefault();

		if (editingBank) {
			// TODO: Uncomment when official authentication is enabled
			// if (!isAdmin) return;
		}

		const payload = {
			name: formData.name.trim(),
			licenseNumber: formData.licenseNumber.trim(),
			city: formData.city.trim(),
			address: formData.address.trim(),
			state: formData.state.trim(),
			contactNumber: formData.contactNumber.trim(),
			mapLocation: formData.mapLocation.trim(),
			inventory: {
				...createEmptyInventory(),
				...formData.inventory,
			},
		};

		if (editingBank) {
			await UpdateBloodBank({
				id: editingBank._id,
				payload: payload,
			});
			setIsFormOpen(false);
			setEditingBank(null);
			return;
		}

		try {
			const created = await CreateBloodBank(payload);
			const newBank = created?.bloodBank ||
				created?.data || {
					...payload,
				};
			setBloodBanks((prev) => [newBank, ...prev]);
			setFormData(createEmptyFormData());
			setIsFormOpen(false);
		} catch (err) {
			console.error(err);
		}
	};

	const handleDeleteBank = async (id) => {
		// TODO: Uncomment when official authentication is enabled
		// if (!isAdmin) return;

		try {
			const confirmDelete = window.confirm(
				"Are you sure to delete this blood bank?",
			);
			if (confirmDelete) {
				await DeleteBloodBank(id);
				setBloodBanks((prev) => prev.filter((bank) => bank._id !== id));
			}
		} catch (err) {
			console.error(err);
		}
	};

	const isSaving = isPending || isUpdating;

	return (
		<>
			<ToastContainer />

			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Blood Bank Management
					</h2>
					<p className="text-sm text-slate-500">
						Manage registered blood banks, hospital facilities, contact details,
						and live blood group stock units.{" "}
					</p>
				</div>
			</header>
			<div className="space-y-6">
				{/* Action & Search Header */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
					<div className="relative flex-1 max-w-md">
						<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by bank name, license, or city..."
							className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
						/>
					</div>

					<button
						type="button"
						onClick={openCreateModal}
						className="cursor-pointer inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
						<Plus className="h-4 w-4" />
						Add Blood Bank
					</button>
				</div>

				{/* Blood Banks Table */}
				<div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					{/* Mobile Stacked Cards */}
					<div className="space-y-4 md:hidden">
						{gettingBloodBanks ?
							<div className="flex items-center justify-center py-8 w-full">
								<SyncLoader
									color="green"
									size={8}
								/>
							</div>
						: filteredBanks.length === 0 ?
							<div className="py-8 text-center text-sm text-slate-400">
								No blood banks found matching your search.
							</div>
						:	filteredBanks.map((bank) => {
								const bankInventory = {
									...createEmptyInventory(),
									...(bank.inventory || {}),
								};

								return (
									<div
										key={`mobile-${bank._id}`}
										className="rounded-xl border border-slate-200 p-4 space-y-3.5 bg-slate-50/40">
										<div className="flex items-start justify-between gap-3">
											<div className="min-w-0">
												<p className="font-semibold text-slate-900 wrap-break-word">
													{bank.name}
												</p>
												<p className="text-xs font-mono text-slate-500">
													{bank.licenseNumber}
												</p>
											</div>

											{/* TODO: Uncomment `isAdmin &&` when official authentication is enabled */}
											{isAdmin && (
												<div className="flex items-center gap-2 shrink-0">
													<button
														type="button"
														onClick={() => openEditModal(bank)}
														className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors">
														<Pencil className="h-3.5 w-3.5" />
														Edit
													</button>
													<button
														type="button"
														disabled={isDeleting}
														onClick={() => handleDeleteBank(bank._id)}
														aria-label={`Delete ${bank.name}`}
														className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50">
														<Trash2 className="h-3.5 w-3.5" />
														Delete
													</button>
												</div>
											)}
										</div>

										<div className="space-y-1.5 text-sm text-slate-600">
											<div className="flex items-start gap-1.5">
												<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
												<div className="min-w-0">
													<p className="font-medium text-slate-800">
														{bank.city}
														{bank.state ? `, ${bank.state}` : ""}
													</p>
													<p className="text-xs text-slate-500 wrap-break-word">
														{bank.address}
													</p>
												</div>
											</div>
											<a
												href={`tel:${bank.contactNumber}`}
												className="inline-flex items-center gap-1.5 text-rose-600 font-medium hover:underline">
												<Phone className="h-3.5 w-3.5" />
												{bank.contactNumber}
											</a>
										</div>

										<div className="pt-2 border-t border-slate-200/70">
											<p className="text-xs font-semibold text-slate-500 mb-2">
												Blood Group Inventory
											</p>
											<div className="grid grid-cols-4 gap-1.5">
												{Object.entries(bankInventory).map(
													([bloodGroup, units]) => {
														const count = Number(units) || 0;
														return (
															<div
																key={bloodGroup}
																className={`text-[10px] p-1 rounded text-center font-medium ${
																	count > 0 ?
																		"bg-red-50 text-red-700 border border-red-200"
																	:	"bg-gray-100 text-gray-400"
																}`}>
																<div>{bloodGroup}</div>
																<div className="font-bold">
																	{count} {count > 1 ? "Units" : "Unit"}
																</div>
															</div>
														);
													},
												)}
											</div>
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
									<th className="py-3 px-4 w-[22%]">Facility &amp; License</th>
									<th className="py-3 px-4 w-[22%]">Location</th>
									<th className="py-3 px-4 w-[15%]">Contact</th>
									<th className="py-3 px-4 w-[27%]">Blood Group Inventory</th>
									{/* TODO: Uncomment `isAdmin &&` when official authentication is enabled */}
									{isAdmin && (
										<th className="py-3 px-4 w-[14%] text-right">Actions</th>
									)}
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{gettingBloodBanks ?
									<tr>
										<td
											colSpan={isAdmin ? 5 : 4}
											className="py-8 text-center text-slate-400">
											<div className="flex items-center justify-center w-full">
												<SyncLoader
													color="green"
													size={8}
												/>
											</div>
										</td>
									</tr>
								: filteredBanks.length === 0 ?
									<tr>
										<td
											colSpan={isAdmin ? 5 : 4}
											className="py-8 text-center text-slate-400">
											No blood banks found matching your search.
										</td>
									</tr>
								:	filteredBanks.map((bank) => {
										const bankInventory = {
											...createEmptyInventory(),
											...(bank.inventory || {}),
										};

										return (
											<tr
												key={`desktop-${bank._id}`}
												className="hover:bg-slate-50/50 transition-colors">
												<td className="py-4 px-4 space-y-1 wrap-break-word">
													<p className="font-semibold text-slate-900">
														{bank.name}
													</p>
													<p className="text-xs font-mono text-slate-500">
														{bank.licenseNumber}
													</p>
												</td>
												<td className="py-4 px-4 text-slate-600 wrap-break-word">
													<div className="flex items-start gap-1.5">
														<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
														<div className="min-w-0">
															<p className="font-medium text-slate-800">
																{bank.city}
																{bank.state ? `, ${bank.state}` : ""}
															</p>
															<p className="text-xs text-slate-500">
																{bank.address}
															</p>
														</div>
													</div>
												</td>
												<td className="py-4 px-4">
													<a
														href={`tel:${bank.contactNumber}`}
														className="inline-flex items-center gap-1.5 text-rose-600 font-medium hover:underline">
														<Phone className="h-3.5 w-3.5 shrink-0" />
														<span className="truncate">
															{bank.contactNumber}
														</span>
													</a>
												</td>
												<td className="py-4 px-4">
													<div className="flex flex-wrap gap-1.5 max-w-xs">
														{Object.entries(bankInventory).map(
															([bloodGroup, units]) => {
																const count = Number(units) || 0;
																return (
																	<div
																		key={bloodGroup}
																		className={`text-[10px] p-1 rounded text-center font-medium ${
																			count > 0 ?
																				"bg-red-50 text-red-700 border border-red-200"
																			:	"bg-gray-100 text-gray-400"
																		}`}>
																		<div>{bloodGroup}</div>
																		<div className="font-bold">
																			{count} {count > 1 ? "Units" : "Unit"}
																		</div>
																	</div>
																);
															},
														)}
													</div>
												</td>

												{/* TODO: Uncomment `isAdmin &&` when official authentication is enabled */}
												{isAdmin && (
													<td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
														<button
															type="button"
															onClick={() => openEditModal(bank)}
															className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors">
															<Pencil className="h-3.5 w-3.5" />
															Edit
														</button>
														<button
															type="button"
															disabled={isDeleting}
															onClick={() => handleDeleteBank(bank._id)}
															className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50">
															<Trash2 className="h-3.5 w-3.5" />
															Delete
														</button>
													</td>
												)}
											</tr>
										);
									})
								}
							</tbody>
						</table>
					</div>
				</div>

				{/* Create / Edit Blood Bank Modal */}
				{isFormOpen && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<Building2 className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										{isAdmin && editingBank ?
											"Edit Blood Bank"
										:	"Register New Blood Bank"}
									</h3>
								</div>
								<button
									type="button"
									onClick={() => setIsFormOpen(false)}
									className="text-slate-400 hover:text-slate-600">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleSaveBank}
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
										Blood Bank Name
									</label>
									<input
										required
										type="text"
										value={formData.name}
										onChange={(e) =>
											setFormData({ ...formData, name: e.target.value })
										}
										placeholder="e.g. North Kolkata Blood Center"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											License Number
										</label>
										<input
											required
											type="text"
											value={formData.licenseNumber}
											onChange={(e) =>
												setFormData({
													...formData,
													licenseNumber: e.target.value,
												})
											}
											placeholder="LIC-WB-2026-XXX"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Contact Number
										</label>
										<input
											required
											type="tel"
											value={formData.contactNumber}
											onChange={(e) => {
												const onlyDigits = e.target.value.replace(/\D/g, "");
												setFormData({
													...formData,
													contactNumber: onlyDigits,
												});
											}}
											maxLength={10}
											minLength={10}
											placeholder="9831000000"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								{/* Blood Group & Units Section */}
								<div className="space-y-2.5 pt-2 border-t border-slate-100">
									<div className="flex items-center justify-between">
										<label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
											Blood Group Inventory (Units)
										</label>
										<span className="text-[11px] text-slate-400">
											Default is 0 if left untouched
										</span>
									</div>

									<div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
										{BLOOD_GROUPS.map((bloodGroup) => (
											<div
												key={bloodGroup}
												className="min-w-0 flex items-center justify-between gap-1.5 p-2 rounded-xl border border-slate-200 bg-slate-50/60">
												<span className="text-xs font-bold text-rose-700 bg-rose-100 px-2 py-1 rounded-md shrink-0">
													{bloodGroup}
												</span>
												<input
													type="number"
													min="0"
													aria-label={`${bloodGroup} units`}
													value={formData.inventory[bloodGroup]}
													onChange={(e) =>
														handleInventoryChange(bloodGroup, e.target.value)
													}
													className="w-full min-w-0 max-w-14 sm:max-w-16 px-2 py-1 text-right text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
												/>
											</div>
										))}
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Full Street Address
									</label>
									<input
										required
										type="text"
										value={formData.address}
										onChange={(e) =>
											setFormData({ ...formData, address: e.target.value })
										}
										placeholder="Street, Landmark, PIN"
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
											value={formData.city}
											onChange={(e) =>
												setFormData({
													...formData,
													city: e.target.value,
												})
											}
											placeholder="Kolkata"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											State
										</label>
										<input
											required
											type="text"
											value={formData.state}
											onChange={(e) =>
												setFormData({ ...formData, state: e.target.value })
											}
											placeholder="West Bengal"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Map Location
									</label>
									<input
										required
										type="text"
										value={formData.mapLocation}
										onChange={(e) =>
											setFormData({ ...formData, mapLocation: e.target.value })
										}
										placeholder="https://maps.app.goo.gl/xxxxxxxxxxxx"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										onClick={() => setIsFormOpen(false)}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
										Cancel
									</button>
									<button
										type="submit"
										disabled={isSaving}
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white">
										{isSaving ?
											<SyncLoader
												color="white"
												size={8}
											/>
										: isAdmin && editingBank ?
											"Save Changes"
										:	"Create Blood Bank"}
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
