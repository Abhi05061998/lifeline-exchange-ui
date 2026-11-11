import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAllBloodReservations } from "../api/bloodReservationApi";
import { Bell, Droplet, Clock, X } from "lucide-react";

export default function NotificationBell({ donorBloodGroup }) {
	const { data: bloodRequests, isLoading } = useQuery({
		queryKey: ["bloodRequests"],
		queryFn: () => fetchAllBloodReservations(),
	});

	const requestsList =
		Array.isArray(bloodRequests) ? bloodRequests : bloodRequests?.data || [];
	const allowedStatuses = ["Pending", "Cross matching", "Reserved"];
	const matchedBloodRequests = requestsList.filter(
		(request) =>
			request.bloodGroupRequired === donorBloodGroup &&
			allowedStatuses.includes(request.status),
	);

	// Helper to turn milliseconds into readable time ago strings
	const formatTimeAgo = (isoDate) => {
		const diffMins = Math.floor(
			(Date.now() - new Date(isoDate).getTime()) / 60000,
			// We divide by 60000 because Date.now() - new Date(isoDate).getTime() gives the time difference in milliseconds, and there are 60,000 milliseconds in 1 minute.
		);
		if (diffMins < 1) return "Just now";
		if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24)
			return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
		const diffDays = Math.floor(diffHours / 24);
		return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
	};

	const [isOpen, setIsOpen] = useState(false);
	const [notifications, setNotifications] = useState(() => {
		if (!matchedBloodRequests || matchedBloodRequests.length === 0) return [];

		const savedReadStatus = localStorage.getItem("donor_read_notifications");
		let readIds = [];
		try {
			if (savedReadStatus) {
				readIds = JSON.parse(savedReadStatus);
			}
		} catch (e) {
			readIds = [];
		}

		return matchedBloodRequests.map((request) => {
			const reqId = request._id || request.id;
			return {
				id: reqId,
				title: "Matching Blood Request! 🩸",
				message: `An urgent ${request.bloodGroupRequired} blood group request has been posted.`,
				time: formatTimeAgo(request.createdAt),
				patientName: request.patientName,
				bloodGroup: request.bloodGroupRequired,
				unitsNeeded: request.unitsNeeded,
				hospital: request.hospitalName,
				contactNumber: request.contactNumber,
				contactEmail: request.contactEmail,
				status: request.status,
				read: readIds.includes(reqId),
			};
		});
	});
	const dropdownRef = useRef(null);

	// Sync notifications whenever bloodRequests data finishes loading or changes
	useEffect(() => {
		if (!matchedBloodRequests) return;

		// Retrieve saved read status IDs from localStorage
		const savedReadStatus = localStorage.getItem("donor_read_notifications");
		let readIds = [];
		try {
			if (savedReadStatus) {
				readIds = JSON.parse(savedReadStatus);
			}
		} catch (e) {
			readIds = [];
		}

		const mapped = matchedBloodRequests.map((request, index) => {
			// Use stable MongoDB _id if available, fallback to index
			const reqId = request._id;
			return {
				id: reqId,
				title: "Matching Blood Request! 🩸",
				message: `An urgent ${request.bloodGroupRequired} blood group request has been posted.`,
				time: formatTimeAgo(request.createdAt),
				patientName: request.patientName,
				bloodGroup: request.bloodGroupRequired,
				unitsNeeded: request.unitsNeeded,
				hospital: request.hospitalName,
				contactNumber: request.contactNumber,
				contactEmail: request.contactEmail,
				status: request.status,
				read: readIds.includes(reqId),
			};
		});

		setNotifications(mapped);
	}, [bloodRequests, donorBloodGroup]);

	// Save read states to localStorage whenever notifications state changes
	useEffect(() => {
		const readIds = notifications.filter((n) => n.read).map((n) => n.id);
		localStorage.setItem("donor_read_notifications", JSON.stringify(readIds));
	}, [notifications]);

	const unreadCount = notifications.filter((n) => !n.read).length;

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleMarkAsRead = (id) => {
		setNotifications((prev) =>
			prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
		);
	};

	const handleMarkAllAsRead = () => {
		setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
	};

	return (
		<div
			className="relative"
			ref={dropdownRef}>
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="p-2 text-slate-400 hover:text-slate-600 relative rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
				aria-label="Notifications">
				<Bell className="h-5 w-5" />
				{unreadCount > 0 && (
					<span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-rose-600 rounded-full ring-2 ring-white animate-pulse"></span>
				)}
			</button>

			{isOpen && !isLoading && (
				<div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
					<div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
						<div className="flex items-center space-x-2">
							<h4 className="font-bold text-slate-900 text-sm">
								Notifications
							</h4>
							{unreadCount > 0 && (
								<span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-xs font-semibold rounded-full">
									{unreadCount} new
								</span>
							)}
						</div>
						<button
							onClick={() => setIsOpen(false)}
							className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
							<X className="h-4 w-4" />
						</button>
					</div>

					<div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
						{notifications.length > 0 ?
							notifications.map((notif) => (
								<div
									key={notif.id}
									onClick={() => handleMarkAsRead(notif.id)}
									className={`p-4 transition-colors cursor-pointer hover:bg-slate-50 flex items-start space-x-3 ${
										!notif.read ? "bg-rose-50/40" : "bg-white"
									}`}>
									<div className="p-2 rounded-xl mt-0.5 shrink-0 bg-rose-100 text-rose-600">
										<Droplet className="h-5 w-5 fill-current" />
									</div>

									<div className="flex-1 space-y-1">
										<div className="flex items-center justify-between">
											<p className="text-xs font-bold text-slate-900">
												{notif.title}
											</p>
											<span className="text-[10px] text-slate-400 flex items-center space-x-1">
												<Clock className="h-3 w-3 mr-0.5" />
												{notif.time}
											</span>
										</div>
										<p className="text-xs text-slate-600 leading-relaxed">
											{notif.message}
										</p>
										{notif.patientName && (
											<p className="text-[11px] font-medium pt-1">
												<strong className="text-rose-600">
													Patient Name :
												</strong>{" "}
												<em className="text-black">{notif.patientName}</em>
											</p>
										)}
										{notif.unitsNeeded && (
											<p className="text-[11px] font-medium pt-1">
												<strong className="text-rose-600">
													Units Needed :
												</strong>{" "}
												<em className="text-black">
													{notif.unitsNeeded} Unit
													{notif.unitsNeeded.length > 1 ? "s" : ""}
												</em>
											</p>
										)}
										{notif.contactNumber && (
											<p className="text-[11px] font-medium pt-1">
												<strong className="text-rose-600">
													Contact Number :
												</strong>{" "}
												<em className="text-black">{notif.contactNumber}</em>
											</p>
										)}
										{notif.contactEmail && (
											<p className="text-[11px] font-medium pt-1">
												<strong className="text-rose-600">
													Contact Email :
												</strong>{" "}
												<em className="text-black">{notif.contactEmail}</em>
											</p>
										)}
										{notif.hospital && (
											<p className="text-[11px] font-medium pt-1">
												<strong className="text-rose-600">Hospital :</strong>{" "}
												<em className="text-black">{notif.hospital}</em>
											</p>
										)}
										{notif.status && (
											<p className="text-[11px] font-medium pt-1">
												<strong className="text-rose-600">Status :</strong>{" "}
												<em className="text-black">
													{notif.status} By the relevant Blood Bank
												</em>
											</p>
										)}
									</div>

									{!notif.read && (
										<span className="h-2 w-2 rounded-full bg-rose-600 self-center shrink-0"></span>
									)}
								</div>
							))
						:	<div className="py-8 text-center text-slate-400 text-xs">
								No matching blood requests at this time.
							</div>
						}
					</div>

					<div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
						<button
							onClick={handleMarkAllAsRead}
							className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer">
							Mark all as read
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
