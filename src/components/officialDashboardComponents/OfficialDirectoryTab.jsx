import { useState } from "react";
import {
	ShieldCheck,
	Plus,
	Search,
	Building2,
	Phone,
	Trash2,
	X,
} from "lucide-react";

export default function OfficialDirectoryTab() {
	const [officials, setOfficials] = useState([
		{
			_id: "off1",
			officialId: "OFF-WB-101",
			name: "Dr. Subrata Ghosh",
			assignedBank: "Central City Blood Bank",
			phone: "9831990011",
			status: "Active",
		},
		{
			_id: "off2",
			officialId: "OFF-WB-102",
			name: "Ananya Mukherjee",
			assignedBank: "Salt Lake Regional Blood Center",
			phone: "9831990022",
			status: "Active",
		},
	]);

	const [searchQuery, setSearchQuery] = useState("");
	const [isModalOpen, setIsModalOpen] = useState(false);

	const [newOfficial, setNewOfficial] = useState({
		officialId: "",
		name: "",
		assignedBank: "",
		phone: "",
		password: "",
	});

	const filteredOfficials = officials.filter(
		(off) =>
			off.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			off.officialId.toLowerCase().includes(searchQuery.toLowerCase()) ||
			off.assignedBank.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const handleCreateOfficial = (e) => {
		e.preventDefault();
		const created = {
			_id: `off_${Date.now()}`,
			officialId: newOfficial.officialId,
			name: newOfficial.name,
			assignedBank: newOfficial.assignedBank,
			phone: newOfficial.phone,
			status: "Active",
		};
		setOfficials((prev) => [created, ...prev]);
		setNewOfficial({
			officialId: "",
			name: "",
			assignedBank: "",
			phone: "",
			password: "",
		});
		setIsModalOpen(false);
	};

	const toggleStatus = (id) => {
		setOfficials((prev) =>
			prev.map((off) =>
				off._id === id ?
					{ ...off, status: off.status === "Active" ? "Suspended" : "Active" }
				:	off,
			),
		);
	};

	const handleRemoveOfficial = (id) => {
		setOfficials((prev) => prev.filter((off) => off._id !== id));
	};

	return (
		<>
			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900 capitalize">
						Official Directory
					</h2>
					<p className="text-sm text-slate-500">
						Manage official institutions, inventory, and network participants.
					</p>
				</div>
			</header>
			<div className="space-y-6">
				{/* Search & Provision Official CTA */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
					<div className="relative flex-1 max-w-md">
						<Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by official name, ID, or blood bank..."
							className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
						/>
					</div>

					<button
						onClick={() => setIsModalOpen(true)}
						className="cursor-pointer inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
						<Plus className="h-4 w-4" />
						Provision Official
					</button>
				</div>

				{/* Officials Table */}
				<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
					<div className="w-full overflow-x-auto rounded-xl border border-slate-100">
						<table className="w-full text-left border-collapse min-w-175">
							<thead>
								<tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/75">
									<th className="py-3 px-4">Official &amp; ID</th>
									<th className="py-3 px-4">Assigned Blood Bank</th>
									<th className="py-3 px-4">Contact</th>
									<th className="py-3 px-4">Access Status</th>
									<th className="py-3 px-4 text-right">Admin Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 text-sm">
								{filteredOfficials.length === 0 ?
									<tr>
										<td
											colSpan="5"
											className="py-8 text-center text-slate-400">
											No official accounts found.
										</td>
									</tr>
								:	filteredOfficials.map((off) => (
										<tr
											key={off._id}
											className="hover:bg-slate-50/50 transition-colors">
											<td className="py-4 px-4 space-y-0.5">
												<p className="font-semibold text-slate-900">
													{off.name}
												</p>
												<p className="text-xs font-mono text-slate-500">
													{off.officialId}
												</p>
											</td>

											<td className="py-4 px-4 text-slate-700">
												<div className="flex items-center gap-1.5 text-xs font-medium">
													<Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
													<span>{off.assignedBank}</span>
												</div>
											</td>

											<td className="py-4 px-4">
												<a
													href={`tel:${off.phone}`}
													className="inline-flex items-center gap-1.5 text-xs text-rose-600 font-medium hover:underline">
													<Phone className="h-3.5 w-3.5" />
													{off.phone}
												</a>
											</td>

											<td className="py-4 px-4 whitespace-nowrap">
												<span
													className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
														off.status === "Active" ?
															"bg-emerald-50 text-emerald-700 border-emerald-200"
														:	"bg-slate-100 text-slate-600 border-slate-200"
													}`}>
													{off.status}
												</span>
											</td>

											<td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
												<button
													onClick={() => toggleStatus(off._id)}
													className="cursor-pointer text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg transition-colors">
													{off.status === "Active" ? "Suspend" : "Activate"}
												</button>
												<button
													onClick={() => handleRemoveOfficial(off._id)}
													className="cursor-pointer inline-flex items-center text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors">
													<Trash2 className="h-3.5 w-3.5" />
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
				{isModalOpen && (
					<div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
						<div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-5">
							<div className="flex items-center justify-between border-b border-slate-100 pb-4">
								<div className="flex items-center gap-2">
									<ShieldCheck className="h-5 w-5 text-rose-600" />
									<h3 className="text-lg font-bold text-slate-900">
										Provision Official Account
									</h3>
								</div>
								<button
									onClick={() => setIsModalOpen(false)}
									className="text-slate-400 hover:text-slate-600">
									<X className="h-5 w-5" />
								</button>
							</div>

							<form
								onSubmit={handleCreateOfficial}
								className="space-y-4">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Official ID
										</label>
										<input
											required
											type="text"
											value={newOfficial.officialId}
											onChange={(e) =>
												setNewOfficial({
													...newOfficial,
													officialId: e.target.value,
												})
											}
											placeholder="OFF-WB-103"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Full Name
										</label>
										<input
											required
											type="text"
											value={newOfficial.name}
											onChange={(e) =>
												setNewOfficial({ ...newOfficial, name: e.target.value })
											}
											placeholder="Dr. Rajesh Verma"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Assigned Blood Bank
									</label>
									<input
										required
										type="text"
										value={newOfficial.assignedBank}
										onChange={(e) =>
											setNewOfficial({
												...newOfficial,
												assignedBank: e.target.value,
											})
										}
										placeholder="Central City Blood Bank"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
									/>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Contact Phone
										</label>
										<input
											required
											type="tel"
											value={newOfficial.phone}
											onChange={(e) =>
												setNewOfficial({
													...newOfficial,
													phone: e.target.value,
												})
											}
											placeholder="9831000000"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
									<div>
										<label className="block text-xs font-semibold text-slate-700 mb-1">
											Initial Password
										</label>
										<input
											required
											type="password"
											value={newOfficial.password}
											onChange={(e) =>
												setNewOfficial({
													...newOfficial,
													password: e.target.value,
												})
											}
											placeholder="Temporary password"
											className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
										/>
									</div>
								</div>

								<div className="flex justify-end gap-3 pt-2">
									<button
										type="button"
										onClick={() => setIsModalOpen(false)}
										className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
										Cancel
									</button>
									<button
										type="submit"
										className="cursor-pointer px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white">
										Create Official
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
