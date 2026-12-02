import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { SyncLoader } from "react-spinners";
import {
	UserCircle,
	Mail,
	Phone,
	Shield,
	Calendar,
	Lock,
	Eye,
	EyeOff,
	Save,
} from "lucide-react";
import getDateTimeComponents from "../utils/getDateTimeComponents";
import {
	fetchOfficialById,
	updateOfficialByIdRequest,
} from "../../api/officialApi";

// Temporary placeholder used while official authentication is not yet wired up
const DEV_FALLBACK_OFFICIAL = {
	_id: "",
	fullName: "Dr. Subrata Ghosh",
	email: "subrata.ghosh@lifeline.org",
	phone: "9831990011",
	role: "admin",
	createdAt: new Date().toISOString(),
};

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
				<span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
					{normalizedRole}
				</span>
			);
		case "volunteer":
			return (
				<span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 capitalize">
					{normalizedRole}
				</span>
			);
		case "admin":
		default:
			return (
				<span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 capitalize">
					{normalizedRole}
				</span>
			);
	}
};

export default function OfficialProfileTab({
	currentOfficial,
	onProfileUpdated,
}) {
	const queryClient = useQueryClient();

	// TODO: Replace fallback once official authentication supplies `currentOfficial`
	const baseOfficial = currentOfficial || DEV_FALLBACK_OFFICIAL;
	const officialId = baseOfficial?._id;

	const { data: fetchedResponse, isLoading } = useQuery({
		queryKey: ["Official", officialId],
		queryFn: () => fetchOfficialById(officialId),
		enabled: Boolean(officialId),
	});

	const profile = fetchedResponse?.official || baseOfficial;

	const [formData, setFormData] = useState({
		fullName: "",
		email: "",
		phone: "",
		newPassword: "",
		confirmPassword: "",
	});

	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	useEffect(() => {
		if (profile) {
			setFormData((prev) => ({
				...prev,
				fullName: profile.fullName || "",
				email: profile.email || "",
				phone: profile.phone || "",
			}));
		}
	}, [profile?._id, profile?.fullName, profile?.email, profile?.phone]);

	const { mutate: updateProfile, isPending: isUpdating } = useMutation({
		mutationFn: updateOfficialByIdRequest,
		onSuccess: (res) => {
			queryClient.invalidateQueries({ queryKey: ["Officials"] });
			if (officialId) {
				queryClient.invalidateQueries({ queryKey: ["Official", officialId] });
			}
			if (res?.official && onProfileUpdated) {
				onProfileUpdated(res.official);
			}
			setFormData((prev) => ({
				...prev,
				newPassword: "",
				confirmPassword: "",
			}));
			setShowNewPassword(false);
			setShowConfirmPassword(false);
			toast.success("Profile updated successfully!", {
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
					"Failed to update profile.",
				{
					position: "top-right",
					autoClose: 3500,
					theme: "light",
					transition: Bounce,
				},
			);
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();

		if (formData.newPassword || formData.confirmPassword) {
			if (formData.newPassword.length < 6) {
				toast.error("New password must be at least 6 characters long.", {
					position: "top-right",
					autoClose: 3000,
					theme: "light",
					transition: Bounce,
				});
				return;
			}
			if (formData.newPassword !== formData.confirmPassword) {
				toast.error("New password and confirm password do not match.", {
					position: "top-right",
					autoClose: 3000,
					theme: "light",
					transition: Bounce,
				});
				return;
			}
		}

		// TODO: Remove this guard once official login provides a real MongoDB `_id`
		if (!officialId) {
			toast.info(
				"Connect official authentication to persist profile changes to the database.",
				{
					position: "top-right",
					autoClose: 3500,
					theme: "light",
					transition: Bounce,
				},
			);
			return;
		}

		const payload = {
			fullName: formData.fullName.trim(),
			email: formData.email.trim(),
			phone: formData.phone.trim(),
		};

		if (formData.newPassword.trim()) {
			payload.password = formData.newPassword;
		}

		updateProfile({
			id: officialId,
			payload,
		});
	};

	const initials = (profile?.fullName || "OF")
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0].toUpperCase())
		.join("");

	return (
		<>
			<ToastContainer />

			<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
				<div>
					<h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
					<p className="text-sm text-slate-500">
						View your official account details and update your contact info or
						password.
					</p>
				</div>
			</header>

			{isLoading ?
				<div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center">
					<SyncLoader
						color="green"
						size={8}
					/>
				</div>
			:	<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Left Account Summary Card */}
					<div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 h-fit">
						<div className="flex items-center gap-4">
							<div className="h-14 w-14 rounded-2xl bg-rose-100 text-rose-700 font-bold text-lg flex items-center justify-center shrink-0">
								{initials}
							</div>
							<div className="min-w-0">
								<h3 className="text-lg font-bold text-slate-900 truncate">
									{profile?.fullName || "Official Staff"}
								</h3>
								<div className="mt-1">{renderRoleBadge(profile?.role)}</div>
							</div>
						</div>

						<div className="pt-4 border-t border-slate-100 space-y-3 text-sm text-slate-600">
							<div className="flex items-center gap-2.5">
								<Mail className="h-4 w-4 text-slate-400 shrink-0" />
								<span className="truncate">{profile?.email || "N/A"}</span>
							</div>

							<div className="flex items-center gap-2.5">
								<Phone className="h-4 w-4 text-slate-400 shrink-0" />
								<span>{profile?.phone || "N/A"}</span>
							</div>

							<div className="flex items-center gap-2.5">
								<Shield className="h-4 w-4 text-slate-400 shrink-0" />
								<span className="capitalize">
									Role: {profile?.role || "admin"} (Assigned by Admin)
								</span>
							</div>

							<div className="flex items-center gap-2.5">
								<Calendar className="h-4 w-4 text-slate-400 shrink-0" />
								<span>Joined: {formatDateSafe(profile?.createdAt)}</span>
							</div>
						</div>
					</div>

					{/* Right Edit Form */}
					<form
						onSubmit={handleSubmit}
						className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
						<div className="space-y-4">
							<div className="flex items-center gap-2 border-b border-slate-100 pb-3">
								<UserCircle className="h-5 w-5 text-rose-600" />
								<h3 className="text-base font-bold text-slate-900">
									Personal &amp; Contact Information
								</h3>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Full Name
									</label>
									<input
										required
										type="text"
										disabled={isUpdating}
										value={formData.fullName}
										onChange={(e) =>
											setFormData({ ...formData, fullName: e.target.value })
										}
										placeholder="Enter your full name"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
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
										value={formData.email}
										onChange={(e) =>
											setFormData({ ...formData, email: e.target.value })
										}
										placeholder="official@lifeline.org"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Phone Number (10 digits)
									</label>
									<input
										required
										type="tel"
										maxLength={10}
										minLength={10}
										pattern="\d{10}"
										disabled={isUpdating}
										value={formData.phone}
										onChange={(e) => {
											const onlyDigits = e.target.value.replace(/\D/g, "");
											setFormData({ ...formData, phone: onlyDigits });
										}}
										placeholder="9831000000"
										className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
									/>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Assigned Role
									</label>
									<input
										disabled
										type="text"
										value={profile?.role || "admin"}
										className="w-full px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 capitalize cursor-not-allowed"
									/>
								</div>
							</div>
						</div>

						{/* Password Update Section */}
						<div className="space-y-4 pt-2">
							<div className="flex items-center gap-2 border-b border-slate-100 pb-3">
								<Lock className="h-5 w-5 text-rose-600" />
								<div>
									<h3 className="text-base font-bold text-slate-900">
										Change Password
									</h3>
									<p className="text-xs text-slate-500">
										Leave blank if you want to keep your current password.
									</p>
								</div>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										New Password (min 6 chars)
									</label>
									<div className="relative">
										<input
											type={showNewPassword ? "text" : "password"}
											minLength={6}
											disabled={isUpdating}
											value={formData.newPassword}
											onChange={(e) =>
												setFormData({
													...formData,
													newPassword: e.target.value,
												})
											}
											placeholder="Enter new password"
											className="w-full pl-3.5 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
										<button
											type="button"
											disabled={isUpdating}
											onClick={() => setShowNewPassword((prev) => !prev)}
											aria-label={
												showNewPassword ? "Hide password" : "Show password"
											}
											className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50">
											{showNewPassword ?
												<EyeOff className="h-4 w-4" />
											:	<Eye className="h-4 w-4" />}
										</button>
									</div>
								</div>

								<div>
									<label className="block text-xs font-semibold text-slate-700 mb-1">
										Confirm New Password
									</label>
									<div className="relative">
										<input
											type={showConfirmPassword ? "text" : "password"}
											minLength={6}
											disabled={isUpdating}
											value={formData.confirmPassword}
											onChange={(e) =>
												setFormData({
													...formData,
													confirmPassword: e.target.value,
												})
											}
											placeholder="Re-enter new password"
											className="w-full pl-3.5 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
										/>
										<button
											type="button"
											disabled={isUpdating}
											onClick={() => setShowConfirmPassword((prev) => !prev)}
											aria-label={
												showConfirmPassword ?
													"Hide confirm password"
												:	"Show confirm password"
											}
											className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50">
											{showConfirmPassword ?
												<EyeOff className="h-4 w-4" />
											:	<Eye className="h-4 w-4" />}
										</button>
									</div>
								</div>
							</div>
						</div>

						<div className="flex justify-end pt-2 border-t border-slate-100">
							<button
								type="submit"
								disabled={isUpdating}
								className="cursor-pointer inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm disabled:opacity-50">
								<Save className="h-4 w-4" />
								{isUpdating ? "Saving..." : "Save Profile"}
							</button>
						</div>
					</form>
				</div>
			}
		</>
	);
}
