import { useState } from "react";
import { Link } from "react-router-dom";
import AppLogo from "./ui/AppLogo";

const Header = () => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			{/* Main Header Bar */}
			<header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-40 border-b border-slate-100">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
					<AppLogo />

					{/* Desktop Navigation */}
					<nav className="hidden md:flex items-center gap-8">
						<a
							href="/#how-it-works"
							className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors">
							How It Works
						</a>
						<a
							href="/#campaigns"
							className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors">
							Blood Drives
						</a>
						<Link
							to="/about"
							className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors">
							About Me
						</Link>
					</nav>

					{/* Desktop Action Buttons */}
					<div className="hidden xl:flex items-center gap-3">
						<Link
							to="/official/dashboard"
							className="text-sm font-medium text-slate-700  hover:border rounded-xl hover:border-red-600  hover:text-red-600 px-3 py-2 transition-colors">
							Official Portal
						</Link>
						<Link
							to="/donor/dashboard"
							className="px-5 py-2.5 text-sm font-semibold bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all shadow-sm shadow-green-200">
							Donor Portal
						</Link>
						<Link
							to="/emergency-booking"
							className="px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all shadow-sm shadow-red-200">
							Book for Blood
						</Link>
						<Link
							to="/track-status"
							className="px-5 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-sm shadow-blue-200">
							Track Status
						</Link>
						<Link
							to="/ai-assistant"
							className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all shadow-sm shadow-teal-200">
							<img
								src="/assets/images/AI-Icon.png"
								alt="AI Assistant"
								className="w-5 h-5 object-contain"
							/>
							LifeLine AI
						</Link>
					</div>

					{/* Mobile Menu Toggle Button */}
					<button
						onClick={() => setIsOpen(true)}
						className="xl:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
						aria-label="Open Sidebar">
						<svg
							className="w-6 h-6"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth="2"
								d="M4 6h16M4 12h16M4 18h16"
							/>
						</svg>
					</button>
				</div>
			</header>

			{/* Mobile Sidebar & Backdrop Overlay (Moved outside header to cover full screen properly) */}
			<div
				className={`xl:hidden fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
				{/* Backdrop Overlay */}
				<div
					className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
					onClick={() => setIsOpen(false)}
				/>

				{/* Sidebar Panel with Solid White Background */}
				<div
					className={`absolute top-0 right-0 w-72 h-auto rounded-2xl bg-white shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
					<div className="space-y-8">
						<div className="flex items-center justify-between border-b border-slate-100 pb-4">
							<span className="font-bold text-slate-900 text-lg">Menu</span>
							<button
								onClick={() => setIsOpen(false)}
								className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors">
								<svg
									className="w-5 h-5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>
						<nav className="flex flex-col space-y-5">
							<a
								href="#how-it-works"
								onClick={() => setIsOpen(false)}
								className="text-base font-medium text-slate-700 hover:text-red-600 transition-colors">
								How It Works
							</a>
							<a
								href="#campaigns"
								onClick={() => setIsOpen(false)}
								className="text-base font-medium text-slate-700 hover:text-red-600 transition-colors">
								Blood Drives
							</a>
							<Link
								to="/about"
								onClick={() => setIsOpen(false)}
								className="text-base font-medium text-slate-700 hover:text-red-600 transition-colors">
								About Me
							</Link>
						</nav>
					</div>

					<div className="border-t border-slate-100 pt-6 flex flex-col space-y-3">
						<Link
							to="/official/dashboard"
							className="text-sm font-medium text-slate-700 rounded-xl hover:text-red-600 hover:border hover:border-red-600 px-3 py-2 transition-colors">
							Official Portal
						</Link>
						<Link
							to="/donor/dashboard"
							className="px-5 py-2.5 text-sm font-semibold bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all shadow-sm shadow-green-200">
							Donor Portal
						</Link>
						<Link
							to="/emergency-booking"
							className="px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all shadow-sm shadow-red-200">
							Book for Blood
						</Link>
						<Link
							to="/track-status"
							className="px-5 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-sm shadow-blue-200">
							Track Status
						</Link>
						<Link
							to="/ai-assistant"
							className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all shadow-sm shadow-teal-200">
							<img
								src="/assets/images/AI-Icon.png"
								alt="AI Assistant"
								className="w-5 h-5 object-contain"
							/>
							LifeLine AI
						</Link>
					</div>
				</div>
			</div>
		</>
	);
};

export default Header;
