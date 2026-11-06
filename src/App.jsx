import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import EmergencyBooking from "./pages/EmergencyBooking";
import Receipt from "./pages/Receipt";
import TrackStatus from "./pages/TrackStatus";
import DonorLogin from "./pages/donor/DonorLogin";
import DonorRegister from "./pages/donor/DonorRegister";
function App() {
	return (
		<Router>
			<Routes>
				<Route
					path="/"
					element={<Home />}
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
			</Routes>
		</Router>
	);
}

export default App;
