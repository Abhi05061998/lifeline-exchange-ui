import { createContext, useContext, useState } from "react";

const AiAssistantContext = createContext();

export function AiAssistantProvider({ children }) {
	const [isAiOpen, setIsAiOpen] = useState(false);

	const openAi = () => setIsAiOpen(true);
	const closeAi = () => setIsAiOpen(false);
	const toggleAi = () => setIsAiOpen((prev) => !prev);

	return (
		<AiAssistantContext.Provider
			value={{ isAiOpen, openAi, closeAi, toggleAi }}>
			{children}
		</AiAssistantContext.Provider>
	);
}

export const useAiAssistant = () => useContext(AiAssistantContext);
