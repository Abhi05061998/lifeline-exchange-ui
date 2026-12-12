import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchCamps } from "../api/campsApi";
import Header from "../components/Header";
import Footer from "../components/Footer";
import getDateTimeComponents from "../components/utils/getDateTimeComponents";

const CampaignsSection = () => {
	const [campaigns, setCampaigns] = useState([]);
	const { data: camps } = useQuery({
		queryKey: ["fetchCamps"],
		queryFn: () => fetchCamps(),
	});
	useEffect(() => {
		if (camps) {
			const upcomingCamps = camps?.filter((camp) => camp.status === "Upcoming");
			setCampaigns(upcomingCamps);
		}
	}, [camps]);
	return (
		<div className="min-h-screen flex flex-col">
			<Header />
			<section
				id="campaigns"
				className="py-20 bg-slate-50/50 border-t border-slate-100 flex-1">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-12">
					<div className="text-center max-w-2xl mx-auto grid gap-3">
						<span className="text-xs font-bold uppercase tracking-wider text-red-600">
							Community Engagement
						</span>
						<h2 className="text-3xl font-bold text-slate-900">
							Upcoming Blood Donation Drives
						</h2>
						<p className="text-slate-600">
							Participate in local camps or organize one to support regional
							reserves.
						</p>
					</div>

					<div className="grid md:grid-cols-2 gap-8">
						{campaigns.map((camp) => (
							<div
								key={camp._id}
								className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/80 grid gap-6 hover:shadow-md transition-all">
								<div className="flex justify-between items-start gap-4">
									<div className="grid gap-1">
										<span className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1 rounded-full w-fit">
											{getDateTimeComponents(camp.date)}
										</span>
										<h3 className="text-xl font-bold text-slate-900 mt-2">
											{camp.campName}
										</h3>
									</div>
									<div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-bold">
										📅
									</div>
								</div>
								<div className="grid gap-2 text-sm text-slate-600 border-t border-slate-100 pt-4">
									<div className="flex items-center gap-2">
										<span className="font-semibold text-slate-900">
											Location:
										</span>{" "}
										{camp.venue}
									</div>

									<div className="flex items-center gap-2">
										<span className="font-semibold text-slate-900">
											Organized By:
										</span>{" "}
										{camp.organizedBy}
									</div>
									<div className="flex items-center gap-2">
										<span className="font-semibold text-slate-900">
											Total Registered Donors:
										</span>{" "}
										{camp.totalDonors}
									</div>
									<div className="flex items-center gap-2">
										<span className="font-semibold text-slate-900">
											Contact Number:
										</span>{" "}
										{camp.organizerContactNumber}
									</div>
								</div>
								<div className="w-full">
									<Link
										className="block w-full text-center cursor-pointer py-3 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 transition-colors text-sm"
										to="/donor/dashboard">
										Register for Drive
									</Link>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>
			<Footer />
		</div>
	);
};

export default CampaignsSection;
