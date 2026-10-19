import AppLogo from "./ui/AppLogo";

const Footer = () => {
	return (
		<footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
				<div className="grid gap-3 max-w-md">
					<AppLogo />
					<p className="text-xs text-slate-500">
						An emergency blood management and community donor coordination
						platform built for reliability and speed, designed & developed by
						Abhisek Chatterjee.
					</p>
				</div>
			</div>
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 mt-8 border-t border-slate-900/60 text-center text-xs text-slate-600">
				&copy; {new Date().getFullYear()} Lifeline Exchange Initiative. All
				rights reserved.
			</div>
		</footer>
	);
};

export default Footer;
