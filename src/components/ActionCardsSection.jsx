import React from "react";
import { Link } from "react-router-dom";

const ActionCardsSection = () => {
	return (
		<section className="py-16 bg-slate-50/50">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="grid md:grid-cols-3 gap-8">
					{/* Emergency Card */}
					<div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/85 hover:shadow-md transition-all flex flex-col justify-between">
						<div className="grid gap-4">
							<div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center font-bold text-xl">
								🚨
							</div>
							<h3 className="text-xl font-bold text-slate-900">
								Emergency Request
							</h3>
							<p className="text-slate-600 text-sm leading-relaxed">
								Need blood units urgently for surgery or accidents? Bypass
								queues and make instant hospital requests safely.
							</p>
						</div>
						<Link
							to="/emergency-booking"
							className="mt-6 text-sm font-bold text-red-600 hover:text-red-700 flex items-center gap-1">
							Request Units &rarr;
						</Link>
					</div>

					{/* Donor Card */}
					<div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/85 hover:shadow-md transition-all flex flex-col justify-between">
						<div className="grid gap-4">
							<div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center font-bold text-xl">
								❤️
							</div>
							<h3 className="text-xl font-bold text-slate-900">
								Become a Donor
							</h3>
							<p className="text-slate-600 text-sm leading-relaxed">
								Register your blood group, track your past donations[cite: 1],
								and get notified when someone nearby needs help.
							</p>
						</div>
						<Link
							to="/login-donor"
							className="mt-6 text-sm font-bold text-red-600 hover:text-red-700 flex items-center gap-1">
							Donor Portal &rarr;
						</Link>
					</div>

					{/* Official Card */}
					<div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/85 hover:shadow-md transition-all flex flex-col justify-between">
						<div className="grid gap-4">
							<div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center font-bold text-xl">
								🏥
							</div>
							<h3 className="text-xl font-bold text-slate-900">
								Blood Bank Official
							</h3>
							<p className="text-slate-600 text-sm leading-relaxed">
								Verified hospital staff and inventory managers can update stock
								levels[cite: 1] and approve reservations securely.
							</p>
						</div>
						<Link
							to="/login-official"
							className="mt-6 text-sm font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1">
							Official Login &rarr;
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
};

export default ActionCardsSection;
