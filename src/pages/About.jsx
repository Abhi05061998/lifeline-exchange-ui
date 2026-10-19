import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";

const About = () => {
	return (
		<div className="min-h-screen bg-white flex flex-col font-sans selection:bg-red-600 selection:text-white">
			<Header />
			<main className="grow py-16 lg:py-24">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-16">
					{/* Header Intro */}
					<div className="text-center grid gap-4">
						<span className="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full w-fit mx-auto">
							Creator & Mission
						</span>
						<h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
							Bridging the Gap Between Emergency and Hope
						</h1>
						<p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
							Lifeline Exchange was independently designed and developed by{" "}
							<span className="font-semibold text-slate-900">
								Abhisek Chatterjee
							</span>{" "}
							to eliminate critical administrative and logistical delays when
							patients need blood units the most.
						</p>
					</div>

					{/* The Problem & Inspiration */}
					<div className="bg-slate-50 border border-slate-200/80 p-8 sm:p-10 rounded-3xl grid gap-6">
						<h2 className="text-2xl font-bold text-slate-900">
							Why I Built Lifeline Exchange
						</h2>
						<p className="text-slate-600 leading-relaxed text-justify">
							During critical medical emergencies, families often scramble from
							hospital to hospital and blood bank to blood bank trying to find
							matching blood inventory. Mandatory registration walls, fragmented
							communication, and outdated local registries add dangerous hours
							to a process where every single second matters.
						</p>
						<p className="text-slate-600 leading-relaxed font-medium bg-white p-6 rounded-2xl border border-slate-100 shadow-xs text-justify">
							My core hope is that this platform will help patient families save
							crucial time finding the exact required amount of that particular
							blood group in the shortest possible time, empowering them to
							secure timely treatment and ultimately save the patient.
						</p>
						<p className="text-slate-600 leading-relaxed text-justify">
							I built this platform to provide a frictionless, high-speed portal
							where emergency seekers can log requests instantly without
							mandatory account creation, while regional blood banks and
							community donors maintain synced, transparent reserves.
						</p>
					</div>

					{/* Core Values */}
					<div className="grid md:grid-cols-3 gap-8">
						<div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm grid gap-3">
							<div className="w-10 h-10 bg-red-100 text-red-600 rounded-lg flex items-center justify-center font-bold">
								⚡
							</div>
							<h3 className="text-lg font-bold text-slate-900">Speed First</h3>
							<p className="text-slate-600 text-sm leading-relaxed text-justify">
								Zero registration friction for emergency blood seekers when
								every second counts.
							</p>
						</div>
						<div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm grid gap-3">
							<div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center font-bold">
								🔍
							</div>
							<h3 className="text-lg font-bold text-slate-900">Transparency</h3>
							<p className="text-slate-600 text-sm leading-relaxed text-justify">
								Real-time tracking of blood units to eliminate guesswork across
								regional institutions.
							</p>
						</div>
						<div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm grid gap-3">
							<div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-lg flex items-center justify-center font-bold">
								🤝
							</div>
							<h3 className="text-lg font-bold text-slate-900">
								Community Trust
							</h3>
							<p className="text-slate-600 text-sm leading-relaxed text-justify">
								Empowering verified donors and healthcare staff to coordinate
								seamlessly.
							</p>
						</div>
					</div>

					{/* Creator Profile Card with Picture & Contacts */}
					<div className="bg-slate-900 text-white p-8 sm:p-10 rounded-3xl flex flex-col sm:flex-row items-center gap-6">
						{/* Profile Picture */}
						<div className="relative shrink-0">
							<img
								src="/assets/images/Photo.jpg"
								alt="Abhisek Chatterjee"
								className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover shadow-md"
								onError={(e) => {
									e.target.style.display = "none";
									e.target.nextSibling.style.display = "flex";
								}}
							/>
							<div className="hidden w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-800 border-2 border-red-500 items-center justify-center text-slate-300 text-xl font-bold">
								AC
							</div>
						</div>

						{/* Creator Info & Contacts */}
						<div className="space-y-3 text-center sm:text-left grow">
							<div>
								<span className="text-xs font-semibold tracking-wider text-red-400 uppercase">
									Full Stack Web Developer
								</span>
								<h3 className="text-2xl font-bold tracking-tight">
									Abhisek Chatterjee
								</h3>
								<p className="text-sm text-slate-400 mt-1 max-w-md">
									Focused on building high-performance, clean, and user-centric
									web applications that solve real-world problems.
								</p>
							</div>

							{/* Contact Details Grid/List */}
							<div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pt-2 text-xs text-slate-300">
								<a
									href="mailto:abhisekchatterjee16@gmail.com"
									className="flex items-center gap-1.5 hover:text-red-400 transition-colors">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
										strokeWidth={1.5}
										stroke="currentColor"
										className="w-4 h-4 text-red-500">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
										/>
									</svg>
									abhisekchatterjee16@gmail.com
								</a>
								<a
									href="tel:+916294937356"
									className="flex items-center gap-1.5 hover:text-red-400 transition-colors">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
										strokeWidth={1.5}
										stroke="currentColor"
										className="w-4 h-4 text-red-500">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z"
										/>
									</svg>
									+91 6294937356
								</a>
							</div>
						</div>
					</div>

					<div className="border-t border-slate-200 pt-8 flex items-center justify-between">
						<Link
							to="/"
							className="px-6 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-colors text-sm">
							← Return Home
						</Link>
					</div>
				</div>
			</main>
			<Footer />
		</div>
	);
};

export default About;
