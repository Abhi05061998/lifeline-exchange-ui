import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios"; // Your configured axios instance

export default function OfficialProtectedRoute({ children }) {
	const navigate = useNavigate();

	// Verify the 30-day cookie session on load
	const { isLoading, isError } = useQuery({
		queryKey: ["officialDashboard"],
		queryFn: async () => {
			const response = await api.get("/dashboard/official");
			return response.data;
		},
	});

	useEffect(() => {
		if (isError) {
			navigate("/official/login", { replace: true });
		}
	}, [isError, navigate]);

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<p className="text-slate-600 font-medium">Verifying session...</p>
			</div>
		);
	}

	if (isError) {
		return null;
	}

	// If valid, render whatever page was passed inside it
	return children;
}
