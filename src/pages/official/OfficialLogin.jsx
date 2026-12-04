import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { Eye, EyeOff, ShieldCheck, Lock } from "lucide-react";
import { officialLogin } from "../../api/officialApi.js";
import Header from "../../components/Header.jsx";
import Footer from "../../components/Footer.jsx";

export default function OfficialLogin() {
	const location = useLocation();
	const navigate = useNavigate();

	useEffect(() => {
		// Show toast ONLY if redirected here from logging out
		if (location.state?.justLoggedOut) {
			toast.success("Logged out successfully");

			// Clear location state so a hard refresh doesn't pop it up again
			window.history.replaceState({}, document.title);
		}
	}, [location.state]);

	const [identifier, setIdentifier] = useState(""); // Email or 10-digit phone
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);

	// TanStack Query mutation for official login
	const {
		mutateAsync: loginOfficial,
		isPending: isLoggingIn,
		isError,
		error,
	} = useMutation({
		mutationFn: () => officialLogin(identifier, password),
		onSuccess: (data) => {
			// Cookie is saved by the browser via httpOnly response headers
			navigate("/official/dashboard", {
				state: { officialProfile: data.user, justLoggedIn: true },
			});
		},
		onError: (err) => {
			const errorMsg =
				err?.response?.data?.message ||
				"Invalid official credentials. Please try again.";
			toast.error(errorMsg);
			console.error("Official login error:", err);
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginOfficial({ identifier, password });
	};

	return (
		<>
			<Header />
			<div className="min-h-screen bg-linear-to-br from-slate-100 via-slate-50 to-indigo-50/50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
				<ToastContainer
					position="top-right"
					autoClose={5000}
					hideProgressBar={false}
					newestOnTop={false}
					closeOnClick
					rtl={false}
					pauseOnFocusLoss
					draggable
					pauseOnHover
					theme="light"
					transition={Bounce}
				/>

				<div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-md border border-slate-200/90">
					<div className="text-center space-y-2">
						<div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center">
							<ShieldCheck className="h-6 w-6" />
						</div>

						<span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-0.5 rounded-full">
							Authorized Personnel Only
						</span>

						<h2 className="text-3xl font-bold tracking-tight text-slate-900">
							Official Sign In
						</h2>
						<p className="text-sm text-slate-600">
							Sign in with your registered staff email or phone number to manage
							blood banks, camps, and donor operations.
						</p>

						{isError && (
							<div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm text-left">
								{error?.response?.data?.message ||
									error?.message ||
									"Authentication failed. Please verify your credentials."}
							</div>
						)}
					</div>

					<form
						className="space-y-6"
						onSubmit={handleSubmit}>
						<div>
							<label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
								Official Email or Phone Number
							</label>
							<input
								type="text"
								value={identifier}
								onChange={(e) => setIdentifier(e.target.value)}
								required
								disabled={isLoggingIn}
								placeholder="Enter staff email or 10-digit phone"
								className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 disabled:opacity-50"
							/>
						</div>

						<div>
							<label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
								Password
							</label>
							<div className="relative">
								<input
									type={showPassword ? "text" : "password"}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									required
									disabled={isLoggingIn}
									placeholder="••••••••"
									className="w-full px-4 py-3 pr-11 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 disabled:opacity-50"
								/>

								<button
									type="button"
									onClick={() => setShowPassword((prev) => !prev)}
									aria-label={showPassword ? "Hide password" : "Show password"}
									className="cursor-pointer absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-700">
									{showPassword ?
										<Eye className="h-5 w-5" />
									:	<EyeOff className="h-5 w-5" />}
								</button>
							</div>
						</div>

						<button
							type="submit"
							disabled={isLoggingIn}
							className="cursor-pointer w-full py-3 px-4 border border-transparent rounded-xl shadow-sm text-white font-medium bg-slate-900 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 transition-colors disabled:opacity-50 flex items-center justify-center">
							{isLoggingIn && (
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
							)}
							{isLoggingIn ? "Authenticating..." : "Sign In to Official Portal"}
						</button>
					</form>

					<div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500 text-center">
						<Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
						<span>
							Staff accounts are provisioned by system administrators only.
						</span>
					</div>
				</div>
			</div>
			<Footer />
		</>
	);
}
