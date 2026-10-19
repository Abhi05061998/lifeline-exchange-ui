import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
	return (
		<div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 font-sans">
			<div className="max-w-md w-full text-center grid gap-6 bg-white p-10 rounded-3xl shadow-sm border border-slate-200">
				<div className="w-20 h-20 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto text-3xl font-black">
					404
				</div>
				<div className="grid gap-2">
					<h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
					<p className="text-slate-600 text-sm">
						The page you are looking for might have been moved, deleted, or
						never existed.
					</p>
				</div>
				<Link
					to="/"
					className="w-full py-3.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors shadow-sm">
					Back to Home
				</Link>
			</div>
		</div>
	);
};

export default NotFound;
