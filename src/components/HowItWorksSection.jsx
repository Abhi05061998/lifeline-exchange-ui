import Header from "./Header";
import Footer from "./Footer";

const HowItWorksSection = () => {
	const steps = [
		{
			step: "01",
			title: "Request or Register",
			desc: "Submit an emergency blood request instantly without delays or sign up as a verified donor.",
		},
		{
			step: "02",
			title: "Smart Matching",
			desc: "Our platform connects urgent requirements directly with regional blood inventories and nearby active donors.",
		},
		{
			step: "03",
			title: "Safe Connection",
			desc: "Coordinate securely and track real-time fulfillment status to ensure timely medical support when every second counts.",
		},
	];

	return (
		<div className="min-h-screen flex flex-col">
			<Header />
			<section
				id="how-it-works"
				className="py-20 bg-white flex-1">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-12">
					<div className="text-center max-w-2xl mx-auto grid gap-3">
						<h2 className="text-3xl font-bold text-slate-900">
							How Lifeline Exchange Works
						</h2>
						<p className="text-slate-600">
							A streamlined process built for absolute clarity and high speed.
						</p>
					</div>

					<div className="grid md:grid-cols-3 gap-8">
						{steps.map((item, index) => (
							<div
								key={index}
								className="p-8 rounded-2xl bg-slate-50 border border-slate-100 grid gap-4 relative">
								<span className="text-4xl font-black text-red-600/20 absolute top-6 right-6">
									{item.step}
								</span>
								<h3 className="text-xl font-bold text-slate-900">
									{item.title}
								</h3>
								<p className="text-slate-600 text-sm leading-relaxed text-justify">
									{item.desc}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>
			<Footer />
		</div>
	);
};

export default HowItWorksSection;
