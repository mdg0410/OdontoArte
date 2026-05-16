import { addKeyword, EVENTS } from '@builderbot/bot';
import { dbService } from '../services/db.service.js';
import { aiService } from '../services/ai.service.js';
import { flowAgendar } from './booking.flow.js';

/**
 * Flujo Principal (Activado solo por saludos específicos)
 */
export const flowPrincipal = addKeyword(['hola', 'buenas', 'buenos dias', 'menu', 'inicio', 'comenzar', 'que tal'])
    .addAction(async (ctx, { flowDynamic }) => {
        const users = dbService.getUsers();
        const user = users.find(u => u.phone === ctx.from);

        if (user) {
            await flowDynamic(`¡Hola **${user.name}**! Qué gusto tenerte de vuelta en **OdontoArte**... 🦷✨`);
        } else {
            await flowDynamic('¡Hola! Bienvenid@ a **OdontoArte**, tu centro odontológico de confianza en Quito. 🦷✨');
        }

        await flowDynamic([
            '¿En qué podemos ayudarte hoy? Por favor, selecciona el número de una opción:',
            '',
            '1️⃣ Ver Catálogo de Servicios Premium 📋',
            '2️⃣ Agendar una Cita Dental 📅',
            '3️⃣ Ubicación y Horarios de Atención 📍',
            '',
            'O si lo prefieres, hazme cualquier pregunta libre (ej: *¿Tienen parqueadero?*). 😊'
        ]);
    });

/**
 * Flujo de Fallback (Manejador Global de Inteligencia Artificial para texto libre)
 */
export const flowFallback = addKeyword(EVENTS.WELCOME)
    .addAction(async (ctx, { flowDynamic, gotoFlow }) => {
        const textIn = ctx.body.trim();
        
        // Si el usuario simplemente digita una opción del menú, la dejamos pasar
        if (['1', '2', '3'].includes(textIn)) return;

        // Procesamos el texto libre con nuestro servicio cognitivo emulado
        const response = await aiService.chat('Prompt base', textIn);

        if (response === 'ENTRADA_AGENDAR') {
            await flowDynamic('¡Perfecto! Con gusto te ayudo a gestionar tu turno. Vamos a iniciar el proceso... 📅');
            return gotoFlow(flowAgendar);
        }

        await flowDynamic(response);
    });
