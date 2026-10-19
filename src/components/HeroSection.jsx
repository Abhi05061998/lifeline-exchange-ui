import { Link } from "react-router-dom";
const HeroSection = () => {
	return (
		<section className="relative overflow-hidden bg-linear-to-b from-white via-slate-50 to-white py-20 lg:py-28">
			{/* Background Image Layer with Low Opacity */}
			<div className="absolute inset-0 bg-[url('/assets/images/landing_page_image.png')] bg-cover bg-center opacity-60 pointer-events-none" />
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
				<div className="max-w-3xl mx-auto text-center grid gap-8">
					<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-red-700 text-xs sm:text-sm font-semibold border border-red-100 mx-auto">
						<span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
						Emergency Blood Reservation & Donor Network
					</div>

					<h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
						Your Community's <span className="text-red-600">Lifeline</span> When
						Every Second Counts.
					</h1>

					<p className="text-lg sm:text-xl text-slate-900 leading-relaxed max-w-2xl mx-auto">
						Instantly connect with regional blood inventories or request
						emergency blood units safely and transparently without mandatory
						delays.
					</p>

					<div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
						<Link
							to="/emergency-booking"
							className="w-full sm:w-auto px-8 py-4 text-base font-bold bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-200 hover:-translate-y-0.5 text-center flex items-center justify-center gap-2">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
								strokeWidth={2.5}
								stroke="currentColor"
								className="w-5 h-5">
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
								/>
							</svg>
							I Need Blood Now (Emergency)
						</Link>
						<Link
							to="/login-donor"
							className="w-full sm:w-auto px-8 py-4 text-base font-bold text-slate-700 bg-white border-2 border-slate-200 rounded-xl hover:border-green-600 hover:text-green-600 transition-all text-center">
							Register / Login as Donor
						</Link>
					</div>

					<p className="text-xs text-slate-700">
						No account required to submit an emergency reservation request.
					</p>
				</div>
			</div>
		</section>
	);
};

export default HeroSection;
