import { Link } from "react-router-dom";
const AppLogo = () => {
	const handleImageError = (e) => {
		e.target.src = "/assets/images/no_image.png"; // Fallback image
	};
	return (
		<Link
			to="/"
			className="flex items-center gap-3">
			<div className="bg-white p-2.5 rounded-xl font-bold text-lg shadow-sm flex items-center justify-center">
				<img
					className="w-5 h-5"
					src="/assets/images/app-logo.png"
					alt="App Logo"
					onError={handleImageError}
				/>
			</div>
			<span className="text-2xl font-bold text-red-700 tracking-tight">
				Lifeline<span className="text-slate-800">Exchange</span>
			</span>
		</Link>
	);
};

export default AppLogo;
