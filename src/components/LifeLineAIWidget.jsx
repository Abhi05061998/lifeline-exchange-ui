import { useState, useRef, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { X, Send, Sparkles, Loader2 } from "lucide-react";
import { aiChatFunction } from "../api/aiApi";
import { useAiAssistant } from "../context/AiAssistantContext";

const INITIAL_MESSAGE = {
	id: "welcome-msg",
	role: "model",
	text: "Hi! I'm LifeLine AI. Ask me about live blood stock, upcoming camps, or donor eligibility.",
};

const QUICK_PROMPTS = [
	"Which blood banks in Kolkata have O-?",
	"Show upcoming blood donation camps",
	"Am I eligible to donate blood?",
];

const MAX_HISTORY_ITEMS = 8;

const createChatMessage = (role, text) => ({
	id:
		typeof crypto !== "undefined" && crypto.randomUUID ?
			crypto.randomUUID()
		:	`${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
	role,
	text,
});

const LifeLineAIWidget = () => {
	const { isAiOpen, toggleAi, closeAi } = useAiAssistant();
	const [input, setInput] = useState("");
	const [messages, setMessages] = useState([INITIAL_MESSAGE]);

	const messagesEndRef = useRef(null);
	const inputRef = useRef(null);

	useEffect(() => {
		if (isAiOpen) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages, isAiOpen]);

	const { mutateAsync: chatWithAI, isPending } = useMutation({
		mutationFn: ({ message, history }) => aiChatFunction(message, history),
	});

	const appendModelMessage = useCallback((text) => {
		setMessages((prev) => [...prev, createChatMessage("model", text)]);
	}, []);

	const sendMessage = useCallback(
		async (textToSend) => {
			const trimmed = textToSend.trim();
			if (!trimmed || isPending) return;

			const historyPayload = messages
				.slice(-MAX_HISTORY_ITEMS)
				.map(({ role, text }) => ({ role, text }));

			setMessages((prev) => [...prev, createChatMessage("user", trimmed)]);
			if (textToSend === input) {
				setInput("");
			}

			try {
				const data = await chatWithAI({
					message: trimmed,
					history: historyPayload,
				});

				appendModelMessage(
					data?.reply || "Sorry, I couldn't process that right now.",
				);
			} catch (err) {
				console.error("LifeLine AI mutation error:", err);
				appendModelMessage(
					err?.response?.data?.message ||
						"Connection error. Please try again in a moment.",
				);
			} finally {
				requestAnimationFrame(() => inputRef.current?.focus());
			}
		},
		[appendModelMessage, chatWithAI, input, isPending, messages],
	);

	const handleSubmit = (e) => {
		e.preventDefault();
		sendMessage(input);
	};

	const handleQuickPrompt = (prompt) => {
		setInput("");
		sendMessage(prompt);
	};

	return (
		<div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
			{/* Chat Drawer */}
			{isAiOpen && (
				<div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
					<div className="bg-teal-600 text-white px-4 py-3 flex items-center justify-between">
						<div className="flex items-center gap-2.5">
							<img
								src="/assets/images/lifeline_AI_logo.png"
								alt="LifeLine AI"
								className="h-9 w-9 rounded-full object-cover bg-white p-0.5 border border-teal-200"
							/>
							<div>
								<h3 className="text-sm font-bold leading-tight flex items-center gap-1">
									LifeLine AI{" "}
									<Sparkles className="h-3.5 w-3.5 text-amber-200" />
								</h3>
								<p className="text-[11px] text-teal-100">
									24/7 Blood &amp; Donor Assistant
								</p>
							</div>
						</div>
						<button
							type="button"
							onClick={closeAi}
							aria-label="Close LifeLine AI"
							className="p-1 rounded-lg hover:bg-teal-700 transition-colors cursor-pointer">
							<X className="h-4 w-4" />
						</button>
					</div>

					<div
						aria-live="polite"
						className="p-4 h-72 overflow-y-auto space-y-3 bg-slate-50 text-sm">
						{messages.map((msg) => (
							<div
								key={msg.id}
								className={`flex ${
									msg.role === "user" ? "justify-end" : "justify-start"
								}`}>
								<div
									className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl leading-relaxed whitespace-pre-line ${
										msg.role === "user" ?
											"bg-teal-600 text-white rounded-br-sm"
										:	"bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-2xs"
									}`}>
									{msg.text}
								</div>
							</div>
						))}

						{isPending && (
							<div className="flex justify-start">
								<div className="bg-white text-slate-500 border border-slate-200 px-3.5 py-2 rounded-2xl rounded-bl-sm text-xs flex items-center gap-2">
									<Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
									<span>LifeLine AI is thinking...</span>
								</div>
							</div>
						)}
						<div ref={messagesEndRef} />
					</div>

					{messages.length === 1 && (
						<div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
							{QUICK_PROMPTS.map((prompt) => (
								<button
									key={prompt}
									type="button"
									onClick={() => handleQuickPrompt(prompt)}
									disabled={isPending}
									className="text-[11px] px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 hover:bg-teal-100 disabled:opacity-50 transition-colors cursor-pointer">
									{prompt}
								</button>
							))}
						</div>
					)}

					<form
						onSubmit={handleSubmit}
						className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
						<input
							ref={inputRef}
							type="text"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Ask LifeLine AI..."
							disabled={isPending}
							className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50"
						/>
						<button
							type="submit"
							disabled={isPending || !input.trim()}
							aria-label="Send message"
							className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-50 transition-colors cursor-pointer">
							<Send className="h-4 w-4" />
						</button>
					</form>
				</div>
			)}

			{/* Floating Mascot Button Visible on Every Page */}
			<button
				type="button"
				onClick={toggleAi}
				aria-label="Toggle LifeLine AI Assistant"
				className="flex items-center gap-2.5 bg-white hover:bg-teal-50 border-2 border-teal-600 rounded-full p-1.5 pr-4 shadow-lg hover:shadow-xl transition-all cursor-pointer">
				<img
					src="/assets/images/lifeline_AI_logo.png"
					alt="LifeLine AI"
					className="h-12 w-12 rounded-full object-cover"
				/>
				<div className="text-left">
					<span className="block text-xs font-bold text-slate-900">
						LifeLine AI
					</span>
					<span className="block text-[10px] font-medium text-teal-600">
						Blood &amp; Donor AI
					</span>
				</div>
			</button>
		</div>
	);
};

export default LifeLineAIWidget;
