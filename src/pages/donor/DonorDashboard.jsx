import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function DonorDashboard() {
	return (
		<div className="min-h-screen flex flex-col bg-slate-50">
			<Header />

			<main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
				<h1 className="text-2xl font-bold text-slate-900">
					Welcome to your Dashboard
				</h1>
				{/* Your dashboard content */}
			</main>

			<Footer />
		</div>
	);
}
