import { useState, useEffect } from "react";
import { X, Droplet, Tent, Calendar, MapPin } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Select, { components } from "react-select";
import { fetchCamps } from "../api/campsApi";
import { donorCampRegister } from "../api/donorCampRegisterApi";
import getDateTimeComponents from "./utils/getDateTimeComponents";
export default function NewRequestModal({ isOpen, onClose, onSubmitSuccess }) {
	const { data: camps, refetch } = useQuery({
		queryKey: ["Camps"],
		queryFn: () => fetchCamps(),
	});

	const [upcomingOrOngoingCamps, setUpcomingOrOngoingCamps] = useState([]);
	const [campId, setCampId] = useState("");
	useEffect(() => {
		const upcomingOrOngoingCamps = camps?.filter((camp) =>
			["Upcoming", "Ongoing"].includes(camp.status),
		);
		setUpcomingOrOngoingCamps(upcomingOrOngoingCamps);
	}, [camps]);
	const {
		mutateAsync: donorCampRegistration,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: () => donorCampRegister(campId),
		onSuccess: () => {
			onSubmitSuccess();
			refetch();
		},
	});
	const campOptions = upcomingOrOngoingCamps?.map((camp) => ({
		value: camp._id,
		label: camp.campName,
		status: camp.status,
		venue: camp.venue,
		date: getDateTimeComponents(camp.date),
	}));
	// Custom Dropdown Indicator that includes the Tent icon on the left
	const CustomDropdownIndicator = (props) => {
		return (
			<components.DropdownIndicator {...props}>
				<div className="flex items-center space-x-2 pr-1">
					<span className="h-4 w-px bg-slate-200"></span>{" "}
					{/* Vertical divider */}
					{/* Default chevron arrow from react-select */}
					<span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
						<Tent className="h-4 w-4 text-red-700" />
					</span>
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
	if (!isOpen) return null;

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			await donorCampRegistration(campId);
			onClose();
		} catch (error) {
			console.error("Failed to create request:", error);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
			<div className="bg-white h-70 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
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
				{isError && (
					<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
						⚠️{" "}
						{error?.response?.data?.message ||
							error?.message ||
							"Something went wrong. Please try again."}
					</div>
				)}
				{/* Modal Body / Form */}
				{upcomingOrOngoingCamps.length > 0 && (
					<form
						onSubmit={handleSubmit}
						className="p-6 overflow-y-auto space-y-4 flex-1">
						{/* Contact Email */}
						<div>
							<label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
								Select The Relevant Camp
							</label>
							<div className="relative">
								<Select
									options={campOptions}
									disabled={isPending}
									placeholder="-- Choose a Blood Donation Camp --"
									onChange={(selectedOption) =>
										setCampId(selectedOption ? selectedOption.value : "")
									}
									value={
										campOptions.find((opt) => opt.value === campId) || null
									}
									required
									components={{ DropdownIndicator: CustomDropdownIndicator }}
									// Custom layout: Camp name on left, Status badge on right
									formatOptionLabel={(option) => (
										<div className="flex items-center justify-between py-1.5">
											{/* Left Side: Name, Venue, & Date */}
											<div className="flex flex-col space-y-0.5 pr-2">
												<span className="font-bold text-slate-900 text-sm">
													{option.label}
												</span>
												<div className="flex flex-wrap items-center space-x-3 text-xs text-slate-500">
													{option.venue && (
														<span className="flex items-center space-x-1 truncate">
															<MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
															<span className="truncate">{option.venue}</span>
														</span>
													)}
													{option.date && (
														<span className="flex items-center space-x-1 shrink-0">
															<Calendar className="h-3.5 w-3.5 text-rose-500 shrink-0" />
															<span>{option.date}</span>
														</span>
													)}
												</div>
											</div>

											{/* Right Side: Status Badge */}
											<span
												className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
													option.status?.toLowerCase() === "ongoing" ?
														"bg-emerald-100 text-emerald-700"
													:	"bg-amber-100 text-amber-700"
												}`}>
												{option.status}
											</span>
										</div>
									)}
									// Clean Tailwind styling overrides for react-select
									classNames={{
										control: (state) =>
											`!bg-white !border-slate-200 !rounded-xl !shadow-sm !min-h-[42px] hover:!border-rose-500 ${state.isFocused ? "!border-rose-600 !ring-2 !ring-rose-500/20" : ""}`,
										menu: () =>
											"!bg-white !border !border-slate-200 !rounded-xl !shadow-xl !overflow-hidden !z-50",
										option: (state) =>
											`!cursor-pointer !transition-colors ${state.isFocused ? "!bg-rose-50/60" : "!bg-white"} ${state.isSelected ? "!bg-rose-100/60" : ""}`,
										placeholder: () => "!text-slate-400 !text-sm pl-6",
										singleValue: () => "!text-slate-900 !text-sm pl-6",
									}}
								/>
							</div>
						</div>

						{/* Modal Footer / Actions */}
						<div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3 shrink-0">
							<button
								type="button"
								onClick={onClose}
								disabled={isPending}
								className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-100 transition-colors cursor-pointer">
								Cancel
							</button>
							<button
								type="submit"
								disabled={isPending}
								className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-700 shadow-lg shadow-rose-600/20 transition-all cursor-pointer disabled:opacity-50">
								{isPending ?
									<svg
										className="animate-spin h-5 w-5 text-white mr-2"
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24">
										<circle
											className="opacity-25"
											cx="12"
											cy="12"
											r="10"
											stroke="currentColor"
											strokeWidth="4"></circle>
										<path
											className="opacity-75"
											fill="currentColor"
											d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
									</svg>
								:	null}
								{isPending ? "Registering" : "Register"}
							</button>
						</div>
					</form>
				)}
			</div>
		</div>
	);
}
