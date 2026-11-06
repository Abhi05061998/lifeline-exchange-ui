import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header.jsx";
import Footer from "../../components/Footer.jsx";

export default function DonorLogin() {
	const [identifier, setIdentifier] = useState("");
	const [password, setPassword] = useState("");

	const handleSubmit = (e) => {
		e.preventDefault();
		// TODO: Integrate your TanStack Query mutation or API call here
		console.log("Logging in with:", { identifier, password });
	};

	return (
		<>
			<Header />
			<div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
				<div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
					<h2 className="text-3xl font-bold tracking-tight text-slate-900">
						Donor Portal Login
					</h2>
					<p className="text-sm text-slate-600">
						Enter your registered email or phone number to access your account.
					</p>
				</div>

				<div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
					<div className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-2xl sm:px-10">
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
									placeholder="e.g. user@example.com or 9876543210"
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
								/>
							</div>

							<div>
								<label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
									Password
								</label>
								<input
									type="password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									required
									placeholder="••••••••"
									className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
								/>
							</div>

							<button
								type="submit"
								className="w-full py-3 px-4 border border-transparent rounded-xl shadow-sm text-white font-medium bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 transition-all">
								Sign In
							</button>
						</form>

						<div className="mt-6 text-center">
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
			</div>
			<Footer />
		</>
	);
}
