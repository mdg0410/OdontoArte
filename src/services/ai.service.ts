/**
 * Mock AI Service (Gemini)
 */
export const aiService = {
    async chat(prompt: string, text: string): Promise<string> {
        console.log('--- Mock AI Processing ---');
        
        const input = text.toLowerCase();
        
        if (input.includes('cita') || input.includes('agendar') || input.includes('atender')) {
            return 'ENTRADA_AGENDAR'; // Special token to trigger flow redirection
        }

        if (input.includes('duele') || input.includes('ortodoncia')) {
            return '¡Excelente pregunta! ✨ En **OdontoArte**, utilizamos técnicas avanzadas para que tu tratamiento de ortodoncia sea lo más cómodo posible. La molestia es mínima y los resultados valen la pena. 🦷 ¿Te gustaría agendar una cita de evaluación?';
        }

        if (input.includes('parqueadero') || input.includes('estacionamiento')) {
            return '¡Sí! 📍 Contamos con parqueadero privado y seguro para todos nuestros pacientes justo al lado de la clínica. ¡Te esperamos sin preocupaciones! 🚗';
        }

        return 'Lo siento, no entendí bien tu consulta. 😅 Pero no te preocupes, puedes elegir una opción del menú principal o preguntarme algo sobre nuestros servicios como "¿Tienen parqueadero?" o "¿Duele la ortodoncia?".';
    }
};
