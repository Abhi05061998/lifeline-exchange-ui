import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import { donorLogin } from "../../api/loginRegisterApi.js";
import Header from "../../components/Header.jsx";
import Footer from "../../components/Footer.jsx";
export default function DonorLogin() {
	const location = useLocation();

	useEffect(() => {
		// Show toast ONLY if redirected here from logging out
		if (location.state?.justLoggedOut) {
			toast.success("Logged out successfully");

			// Clear location state so a hard refresh doesn't pop it up again
			window.history.replaceState({}, document.title);
		}
	}, [location.state]);
	const [identifier, setIdentifier] = useState(""); // Can be email or phone
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const navigate = useNavigate();

	// TanStack Query mutation for logging in
	const {
		mutateAsync: loginDonor,
		isPending: isLoggingIn,
		isError,
		error,
	} = useMutation({
		mutationFn: () => donorLogin(identifier, password),
		onSuccess: (data) => {
			// Cookie is automatically saved by the browser via httpOnly response headers
			// Redirect the user straight to their dashboard
			navigate("/donor/dashboard", {
				state: { donorProfile: data, justLoggedIn: true },
			});
		},
		onError: (error) => {
			const errorMsg =
				error?.response?.data?.message ||
				"Invalid credentials. Please try again.";
			toast.error(errorMsg);
			console.error("Login error:", error);
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginDonor({ identifier, password });
	};

	return (
		<>
			<Header />
			<div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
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

				<div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
					<div className="text-center space-y-2">
						<h2 className="text-3xl font-bold tracking-tight text-slate-900">
							Donor Sign In
						</h2>
						<p className="text-sm text-slate-600">
							Enter your email or phone number to access your donor portal.
						</p>
						{isError && (
							<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
								⚠️{" "}
								{error?.response?.data?.message ||
									error?.message ||
									"Something went wrong. Please try again."}
							</div>
						)}
					</div>

					<form
						className="space-y-6"
						onSubmit={handleSubmit}>
						<div>
							<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
								Email or Phone Number
							</label>
							<input
								type="text"
								value={identifier}
								onChange={(e) => setIdentifier(e.target.value)}
								required
								disabled={isLoggingIn}
								placeholder="Enter email or 10-digit phone"
								className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
							/>
						</div>

						<div>
							<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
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
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
								/>

								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									className="absolute inset-y-0 right-0 pr-3 flex items-center">
									{showPassword ?
										<Eye className="h-5 w-5 " />
									:	<EyeOff className="h-5 w-5 " />}
								</button>
							</div>
						</div>

						<button
							type="submit"
							disabled={isLoggingIn}
							className="cursor-pointer w-full py-3 px-4 border border-transparent rounded-xl shadow-sm text-white font-medium bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 transition-all disabled:opacity-50 flex items-center justify-center">
							{isLoggingIn ?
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
							{isLoggingIn ? "Signing In..." : "Sign In"}
						</button>
					</form>

					<div className="text-center mt-4">
						<p className="text-sm text-slate-600">
							Don't have an account?{" "}
							<Link
								to="/donor/register"
								className="font-medium text-rose-600 hover:text-rose-500 underline underline-offset-4">
								Register here
							</Link>
						</p>
					</div>
				</div>
			</div>
			<Footer />
		</>
	);
}
