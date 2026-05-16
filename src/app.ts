import { createBot, createProvider, createFlow, MemoryDB } from '@builderbot/bot';
import { BaileysProvider } from '@builderbot/provider-baileys';
import { flowPrincipal, flowFallback } from './flows/main.flow.js';
import { flowCatalogo, flowUbicacion } from './flows/info.flow.js';
import { flowAgendar, flowSeleccionFecha } from './flows/booking.flow.js';
import { flowAdminAlerta } from './flows/admin.flow.js';

/**
 * Función Principal de Inicio
 */
const main = async () => {
    // Configuración del Proveedor (Baileys)
    const adapterProvider = createProvider(BaileysProvider);

    // Configuración de la Base de Datos (Memoria para el estado del bot)
    const adapterDB = new MemoryDB();

    // Registro de todos los Flujos
    const adapterFlow = createFlow([
        flowPrincipal,
        flowCatalogo,
        flowUbicacion,
        flowAgendar,
        flowSeleccionFecha,
        flowAdminAlerta,
        flowFallback // El fallback siempre al final o como manejador global
    ]);

    // Inicialización del Bot
    const { handleCtx } = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
    });

    console.log('--- 🦷 OdontoArte Bot Beta Iniciado 🦷 ---');
    console.log('Esperando mensajes...');
};

main();
