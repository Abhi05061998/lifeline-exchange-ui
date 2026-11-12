import { useState, useEffect } from "react";
import { X, Droplet, User, Building2, Phone, Mail, Hash } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchCamps } from "../api/campsApi";
export default function NewRequestModal({ isOpen, onClose, onSubmitSuccess }) {
	const { data: camps, isLoading: isPending } = useQuery({
		queryKey: ["Camps"],
		queryFn: () => fetchCamps(),
	});

	const [upcomingOrOngoingCamps, setUpcomingOrOngoingCamps] = useState([]);
	const [campId, setCampId] = useState("");
	useEffect(() => {
		const upcomingOrOngoingCamps = camps?.filter(
			(camp) => camp.status === "Upcoming" || "Ongoing",
		);
		setUpcomingOrOngoingCamps(upcomingOrOngoingCamps);
	}, [camps]);
	if (!isOpen) return null;

	const handleSubmit = async (e) => {
		e.preventDefault();

		try {
			// Replace this with your actual API call / TanStack Query mutation function
			// e.g., await createBloodReservation(formData);

			console.log("Submitting new request:", formData);
			// Trigger success callback and close modal
			if (onSubmitSuccess) onSubmitSuccess(formData);
			onClose();
		} catch (error) {
			console.error("Failed to create request:", error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
			<div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
				{/* Modal Header */}
				<div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
					<div className="flex items-center space-x-2">
						<div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
							<Droplet className="h-5 w-5 fill-current" />
						</div>
						<h3 className="font-bold text-slate-900 text-base">
							Register for a Blood Donation Camp
						</h3>
					</div>
					<button
						onClick={onClose}
						className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/50 transition-colors cursor-pointer">
						<X className="h-5 w-5" />
					</button>
				</div>

				{/* Modal Body / Form */}
				<form
					onSubmit={handleSubmit}
					className="p-6 overflow-y-auto space-y-4 flex-1">
					{/* Contact Email */}
					<div>
						<label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
							Select The Relevant Camp
						</label>
						<div className="relative">
							<select
								className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white"
								id="campId"
								disabled={isPending}
								onChange={(e) => setCampId(e.target.value)}
								value={campId}
								required>
								<option value="">-- Choose a Blood Donation Camp --</option>
								{upcomingOrOngoingCamps?.map((camp) => (
									<option
										key={camp._id}
										value={camp._id}>
										{camp.name}
									</option>
								))}
							</select>
						</div>
					</div>

					{/* Modal Footer / Actions */}
					<div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3 shrink-0">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-100 transition-colors cursor-pointer">
							Cancel
						</button>
						<button
							type="submit"
							disabled={isPending}
							className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-700 shadow-lg shadow-rose-600/20 transition-all cursor-pointer disabled:opacity-50">
							{isPending ? "Registering..." : "Register"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
