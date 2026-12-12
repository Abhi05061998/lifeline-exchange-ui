import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CampaignsSection from "./pages/CampaignsSection";
import About from "./pages/About";
import HowItWorksSection from "./components/HowItWorksSection";
import NotFound from "./pages/NotFound";
import EmergencyBooking from "./pages/EmergencyBooking";
import Receipt from "./pages/Receipt";
import TrackStatus from "./pages/TrackStatus";
import DonorLogin from "./pages/donor/DonorLogin";
import OfficialLogin from "./pages/official/OfficialLogin";
import DonorRegister from "./pages/donor/DonorRegister";
import DonorDashboard from "./pages/donor/DonorDashboard";
import DonorProtectedRoute from "./components/DonorProtectedRoute";
import OfficialProtectedRoute from "./components/OfficialProtectedRoute";
import OfficialDashboard from "./pages/official/OfficialDashboard";
import LifeLineAIWidget from "./components/LifeLineAIWidget";
import { AiAssistantProvider } from "./context/AiAssistantContext";
function App() {
	return (
		<AiAssistantProvider>
			<Router>
				<Routes>
					<Route
						path="/"
						element={<Home />}
					/>
					<Route
						path="/campaigns"
						element={<CampaignsSection />}
					/>
					<Route
						path="/how-it-works"
						element={<HowItWorksSection />}
					/>
					<Route
						path="/about"
						element={<About />}
					/>
					<Route
						path="/emergency-booking"
						element={<EmergencyBooking />}
					/>
					<Route
						path="*"
						element={<NotFound />}
					/>
					<Route
						path="/receipt"
						element={<Receipt />}
					/>
					<Route
						path="/track-status"
						element={<TrackStatus />}
					/>
					<Route
						path="/donor/login"
						element={<DonorLogin />}
					/>
					<Route
						path="/donor/register"
						element={<DonorRegister />}
					/>
					<Route
						path="/donor/dashboard"
						element={
							<DonorProtectedRoute>
								<DonorDashboard />
							</DonorProtectedRoute>
						}
					/>
					<Route
						path="/official/dashboard"
						element={
							<OfficialProtectedRoute>
								<OfficialDashboard />
							</OfficialProtectedRoute>
						}
					/>
					<Route
						path="/official/login"
						element={<OfficialLogin />}
					/>
				</Routes>
			</Router>
			<LifeLineAIWidget />
		</AiAssistantProvider>
	);
}

export default App;
