import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import ActionCardsSection from "../components/ActionCardsSection";
import HowItWorksSection from "../components/HowItWorksSection";
import Footer from "../components/Footer";

const Home = () => {
	return (
		<div className="min-h-screen bg-white flex flex-col font-sans selection:bg-red-600 selection:text-white">
			<Header />
			<main className="grow">
				<HeroSection />
				<ActionCardsSection />
			</main>
			<Footer />
		</div>
	);
};

export default Home;
