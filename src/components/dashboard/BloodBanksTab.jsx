import { useState } from "react";
import {
	Building2,
	Plus,
	Search,
	MapPin,
	Phone,
	Droplet,
	Pencil,
	Trash2,
	X,
} from "lucide-react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const INITIAL_STOCK = {
	"A+": 15,
	"A-": 4,
	"B+": 20,
	"B-": 3,
	"O+": 25,
	"O-": 2,
	"AB+": 12,
	"AB-": 6,
};

export default function BloodBanksTab() {
	const [bloodBanks, setBloodBanks] = useState([
		{
			_id: "bb1",
			name: "Central City Blood Bank",
			licenseNumber: "LIC-WB-2026-991",
			city: "Kolkata",
			address: "14 AJC Bose Road, Kolkata",
			phone: "9831000001",
			stock: { ...INITIAL_STOCK },
		},
		{
			_id: "bb2",
			name: "Salt Lake Regional Blood Center",
			licenseNumber: "LIC-WB-2026-412",
			city: "Bidhannagar",
			address: "Sector V, Salt Lake, Kolkata",
			phone: "9831000002",
			stock: {
				"A+": 22,
				"A-": 6,
				"B+": 18,
				"B-": 5,
				"O+": 30,
				"O-": 4,
				"AB+": 14,
				"AB-": 8,
			},
		},
	]);

	const [searchQuery, setSearchQuery] = useState("");
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingBank, setEditingBank] = useState(null);
	const [stockModalBank, setStockModalBank] = useState(null);

	const [formData, setFormData] = useState({
		name: "",
		licenseNumber: "",
		city: "",
		address: "",
		phone: "",
	});

	const filteredBanks = bloodBanks.filter(
		(bank) =>
			bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			bank.licenseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
			bank.city.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const openCreateModal = () => {
		setEditingBank(null);
		setFormData({
			name: "",
			licenseNumber: "",
			city: "",
			address: "",
			phone: "",
		});
		setIsFormOpen(true);
	};

	const openEditModal = (bank) => {
		setEditingBank(bank);
		setFormData({
			name: bank.name,
			licenseNumber: bank.licenseNumber,
			city: bank.city,
			address: bank.address,
			phone: bank.phone,
		});
		setIsFormOpen(true);
	};

	const handleSaveBank = (e) => {
		e.preventDefault();
		if (editingBank) {
			setBloodBanks((prev) =>
				prev.map((b) =>
					b._id === editingBank._id ? { ...b, ...formData } : b,
				),
			);
		} else {
			const newBank = {
				_id: `bb_${Date.now()}`,
				...formData,
				stock: {
					"A+": 0,
					"A-": 0,
					"B+": 0,
					"B-": 0,
					"O+": 0,
					"O-": 0,
					"AB+": 0,
					"AB-": 0,
				},
			};
			setBloodBanks((prev) => [newBank, ...prev]);
		}
		setIsFormOpen(false);
	};

	const handleDeleteBank = (id) => {
		setBloodBanks((prev) => prev.filter((b) => b._id !== id));
	};

	const handleStockChange = (group, value) => {
		const parsed = Math.max(0, Number(value) || 0);
		setStockModalBank((prev) => ({
			...prev,
			stock: { ...prev.stock, [group]: parsed },
		}));
	};

	const saveStockUpdates = () => {
		setBloodBanks((prev) =>
			prev.map((b) => (b._id === stockModalBank._id ? stockModalBank : b)),
		);
		setStockModalBank(null);
	};

	return (
		<>
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Blood Bank Management
					</h2>
					<p className="text-sm text-slate-500">
						Manage official institutions, inventory, and network participants.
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
						onClick={openCreateModal}
						className="cursor-pointer inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
						<Plus className="h-4 w-4" />
						Add Blood Bank
					</button>
				</div>

				{/* Blood Banks Table */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					<div className="w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-180">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Facility &amp; License</th>
									<th className="py-3 px-4">Location</th>
									<th className="py-3 px-4">Contact</th>
									<th className="py-3 px-4">Total Units</th>
									<th className="py-3 px-4 text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{filteredBanks.length === 0 ?
									<tr>
										<td
											colSpan="5"
											className="py-8 text-center text-slate-400">
											No blood banks found matching your search.
										</td>
									</tr>
								:	filteredBanks.map((bank) => {
										const totalUnits = Object.values(bank.stock).reduce(
											(sum, n) => sum + n,
											0,
										);

										return (
											<tr
												key={bank._id}
												className="hover:bg-slate-50/50 transition-colors">
												<td className="py-4 px-4 space-y-1">
													<p className="font-semibold text-slate-900">
														{bank.name}
													</p>
													<p className="text-xs font-mono text-slate-500">
														{bank.licenseNumber}
													</p>
												</td>
												<td className="py-4 px-4 text-slate-600">
													<div className="flex items-start gap-1.5">
														<MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
														<div>
															<p className="font-medium text-slate-800">
																{bank.city}
															</p>
															<p className="text-xs text-slate-500">
																{bank.address}
															</p>
														</div>
													</div>
												</td>
												<td className="py-4 px-4">
													<a
														href={`tel:${bank.phone}`}
														className="inline-flex items-center gap-1.5 text-rose-600 font-medium hover:underline">
														<Phone className="h-3.5 w-3.5" />
														{bank.phone}
													</a>
												</td>
												<td className="py-4 px-4">
													<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
														<Droplet className="h-3 w-3" />
														{totalUnits} Units
													</span>
												</td>
												<td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
													<button
														onClick={() => setStockModalBank({ ...bank })}
														className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors">
														<Droplet className="h-3.5 w-3.5" />
														Stocks
													</button>
													<button
														onClick={() => openEditModal(bank)}
														className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors">
														<Pencil className="h-3.5 w-3.5" />
														Edit
													</button>
													<button
														onClick={() => handleDeleteBank(bank._id)}
														className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors">
														<Trash2 className="h-3.5 w-3.5" />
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

				{/* Create / Edit Blood Bank Modal */}
				{isFormOpen && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<Building2 className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										{editingBank ?
											"Edit Blood Bank"
										:	"Register New Blood Bank"}
									</h3>
								</div>
								<button
									onClick={() => setIsFormOpen(false)}
									className="text-slate-400 hover:text-slate-600">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleSaveBank}
								className="space-y-4">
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
											Contact Phone
										</label>
										<input
											required
											type="tel"
											value={formData.phone}
											onChange={(e) =>
												setFormData({ ...formData, phone: e.target.value })
											}
											placeholder="9831000000"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										City / District
									</label>
									<input
										required
										type="text"
										value={formData.city}
										onChange={(e) =>
											setFormData({ ...formData, city: e.target.value })
										}
										placeholder="Kolkata"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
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

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										onClick={() => setIsFormOpen(false)}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
										Cancel
									</button>
									<button
										type="submit"
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white">
										{editingBank ? "Save Changes" : "Create Blood Bank"}
									</button>
								</div>
							</form>
						</div>
					</div>
				)}

				{/* Per-Bank Stock Management Modal */}
				{stockModalBank && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-5">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div>
									<h3 className="text-lg font-bold text-slate-900">
										Manage Blood Stocks
									</h3>
									<p className="text-xs text-slate-500">
										{stockModalBank.name}
									</p>
								</div>
								<button
									onClick={() => setStockModalBank(null)}
									className="text-slate-400 hover:text-slate-600">
									<X className="h-5 w-5" />
								</button>
							</div>

							<div className="grid grid-cols-2 gap-3">
								{BLOOD_GROUPS.map((group) => (
									<div
										key={group}
										className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
										<span className="font-bold text-sm text-rose-700 bg-rose-100 px-2.5 py-1 rounded-lg">
											{group}
										</span>
										<input
											type="number"
											min="0"
											value={stockModalBank.stock[group] ?? 0}
											onChange={(e) => handleStockChange(group, e.target.value)}
											className="w-20 px-2.5 py-1.5 text-right font-semibold text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								))}
							</div>

							<div className="flex justify-end gap-3 pt-2">
								<button
									onClick={() => setStockModalBank(null)}
									className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
									Cancel
								</button>
								<button
									onClick={saveStockUpdates}
									className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white">
									Update Inventory
								</button>
							</div>
						</div>
					</div>
				)}
			</div>
		</>
	);
}
