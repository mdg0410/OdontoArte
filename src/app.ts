import { fetchLatestWaWebVersion } from '@whiskeysockets/baileys';
import { createBot, createProvider, createFlow, MemoryDB } from '@builderbot/bot';
import { BaileysProvider } from '@builderbot/provider-baileys';
import { flowPrincipal, flowFallback } from './flows/main.flow.js';
import { flowCatalogo, flowUbicacion } from './flows/info.flow.js';
import { flowAgendar, flowSeleccionFecha } from './flows/booking.flow.js';
import { flowAdminAlerta } from './flows/admin.flow.js';

// 1. Definir el puerto (por defecto 3008 si no existe en las variables de entorno)
const PORT = process.env.PORT ?? 3008;

/**
 * Función Principal de Inicio
 */
const main = async () => {
    // Configuración del Proveedor (Baileys)
    // Nota opcional: Si tienes problemas de autenticación, puedes pasar la versión fija como en el ejemplo
    const { version } = await fetchLatestWaWebVersion();
    const adapterProvider = createProvider(BaileysProvider, {
        version
    });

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
        flowFallback
    ]);

    // 2. Extraer 'httpServer' de la inicialización del bot
    const { handleCtx, httpServer } = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
    });

    console.log('--- 🦷 OdontoArte Bot Beta Iniciado 🦷 ---');
    console.log('Esperando mensajes...');

    // 3. Encender el servidor HTTP para habilitar el servicio del QR
    httpServer(+PORT);
    console.log(`Servidor HTTP del bot corriendo en el puerto ${PORT}`);
};

main();
