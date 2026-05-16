🤖 BuilderBot: Skill de Contexto para Desarrollo con LLMs

1. Descripción General y Ecosistema

BuilderBot es un framework gratuito y de código abierto, creado por Leifer Méndez (quien también creó el popular bot-whatsapp). Su propósito es simplificar la creación de chatbots para canales como WhatsApp y Telegram. Ha sido diseñado con una arquitectura modular, agnóstica al proveedor, que permite a los desarrolladores crear flujos de conversación, integrar IA y cambiar de base de datos o proveedor de mensajería sin reescribir la lógica central.

Componentes Clave del Ecosistema:

· @builderbot/bot: El núcleo del framework con la lógica principal.
· @builderbot/cli: Herramienta de línea de comandos para crear proyectos.
· Providers (8 oficiales): Conectores para WhatsApp, Telegram, etc..
· Database Adapters: Adaptadores para Memory, JSON, Mongo, MySQL, Postgres, etc.
· AI Integrations: Contextos para Dialogflow, OpenAI, etc.

2. Conceptos Fundamentales

La arquitectura se basa en tres pilares que se pasan como configuración a la función createBot:

· Flow: Es el corazón de la conversación. Se construye con addKeyword para definir disparadores y addAnswer o addAction para las respuestas y la lógica. Los flujos son arrays de definiciones de flujo que se pasan a createFlow.
· Provider: Actúa como el conector con la plataforma de mensajería (WhatsApp, Telegram, etc.). Se instancia con createProvider.
· Database: Proporciona persistencia. Se instancia con new MemoryDB() (o el adaptador correspondiente) y se pasa al bot.

3. API y Uso Esencial

3.1. Métodos de Flujo (Flow)

Estos métodos se encadenan para construir la lógica de la conversación.

· addKeyword(trigger: string | string[]): Define la(s) palabra(s) clave que inician un flujo.
  ```typescript
  import { addKeyword } from '@builderbot/bot';
  // Flujo simple
  addKeyword('hola').addAnswer('¡Bienvenido!');
  // Flujo con múltiples palabras clave
  addKeyword(['hola', 'hi', 'hello']).addAnswer('¡Bienvenido!');
  ```
· addAnswer(message: string | string[], options?: AnswerOptions, callback?: Function): Envía una respuesta al usuario.
  ```typescript
  // Con opciones de multimedia y captura
  .addAnswer('¿Cuál es tu nombre?', { capture: true, media: 'url_o_path' }, async (ctx, { state }) => {
      // Lógica con el contexto (ctx) y el estado (state)
      const nombre = ctx.body;
      console.log(`El usuario dijo: ${nombre}`);
  })
  ```
· addAction(callback: Function | { capture: true }, callback?: Function): Ejecuta lógica arbitraria sin enviar necesariamente un mensaje al usuario. Ideal para procesos en segundo plano o validaciones complejas.
  ```typescript
  .addAction(async (ctx, { flowDynamic, provider }) => {
      // Lógica compleja, llamadas a API, etc.
      await flowDynamic('Procesando tu solicitud...');
  })
  ```

3.2. Control de Flujo (Callbacks Esenciales)

Dentro de los callbacks de addAnswer y addAction, tienes acceso a estos métodos:

· flowDynamic(message: string | string[]): Envía un mensaje dinámico en medio de un flujo sin necesidad de una nueva respuesta estática.
  ```typescript
  .addAction(async (_, { flowDynamic }) => {
      await flowDynamic('Este mensaje se genera dinámicamente.');
  })
  ```
· gotoFlow(flow: any): Redirige la conversación a otro flujo definido previamente.
  ```typescript
  .addAction(async (_, { gotoFlow }) => {
      // Suponiendo que 'otroFlujo' está definido e importado
      return gotoFlow(otroFlujo);
  })
  ```
· endFlow(): Finaliza el flujo actual abruptamente.
· fallBack(): Permite manejar entradas no válidas o repetir la última pregunta.
· state: Objeto para persistir datos temporales del usuario durante la conversación.
  ```typescript
  .addAnswer('¿Nombre?', { capture: true }, async (ctx, { state }) => {
      await state.update({ nombre: ctx.body });
  })
  .addAnswer('Gracias {nombre}', async (ctx, { state }) => {
      const datos = state.getMyState();
      // datos.nombre contiene el valor capturado
  })
  ```

3.3. El Objeto ctx (Contexto)

Disponible en cada callback, contiene información vital de la interacción actual:

· ctx.from: Número de teléfono del remitente (con prefijo internacional).
· ctx.body: El texto del mensaje recibido.
· ctx.name: Nombre del perfil del usuario en la plataforma.
· ctx.key.remoteJid: El JID (Jabber ID) completo del remitente, útil para funciones avanzadas de Baileys.

3.4. Eventos del Sistema

Se utilizan para capturar tipos de mensajes específicos, como un "Hola" o una imagen.

```typescript
import { addKeyword, EVENTS } from '@builderbot/bot';

// Flujo que se activa con cualquier mensaje de texto sin keyword específica
const flujoBienvenida = addKeyword(EVENTS.WELCOME).addAnswer('¡Bienvenido a mi tienda!');

// Flujo que se activa al recibir una imagen o video
const flujoMedia = addKeyword(EVENTS.MEDIA).addAnswer('Gracias por la imagen.', async (ctx, { provider }) => {
    const localPath = await provider.saveFile(ctx, { path: './media/' });
    console.log(`Archivo guardado en: ${localPath}`);
});
```

3.5. Blacklist (Lista Negra)

Permite bloquear números dinámicamente. El método blacklist está disponible en los callbacks.

```typescript
.addAction(async (ctx, { blacklist }) => {
    // Bloquear un número
    await blacklist.add('1234567890');
    // Verificar si está bloqueado
    const isBlocked = blacklist.checkIf(ctx.from);
    // Desbloquear
    blacklist.remove('1234567890');
})
```

4. Configuración e Inicialización del Bot

4.1. createBot

Es la función principal que inicia el bot. Requiere flow, provider y database. Acepta configuraciones adicionales.

```typescript
import { createBot, createProvider, createFlow, addKeyword, MemoryDB } from '@builderbot/bot';
import { BaileysProvider } from '@builderbot/provider-baileys';

const flujoPrincipal = addKeyword('info').addAnswer('Somos una tienda online...');

const main = async () => {
    const adapterDB = new MemoryDB();
    const adapterFlow = createFlow([flujoPrincipal]);
    const adapterProvider = createProvider(BaileysProvider);

    const { httpServer } = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
        // Configuraciones adicionales opcionales
        // blackList: ['1234567890'], // Lista negra inicial
        // globalState: { tienda: 'online' } // Estado global inicial
    });

    httpServer(3008); // Puerto del servidor HTTP para QR y webhooks
};
main();
```

5. Providers (Proveedores de Mensajería)

Son la capa de abstracción para conectar con distintas plataformas. Se instancian con createProvider. Estos son los oficiales:

Proveedor Plataforma Tipo de Conexión
Baileys (@builderbot/provider-baileys) WhatsApp WebSocket (gratuito, no oficial)
Meta (@builderbot/provider-meta) WhatsApp Business API Oficial de Meta
Twilio (@builderbot/provider-twilio) SMS/WhatsApp API de Twilio
Telegram (@builderbot/provider-telegram) Telegram API de Bot de Telegram
Venom WhatsApp Puppeteer (automatización de navegador)
WPPConnect WhatsApp Puppeteer
Web WhatsApp WhatsApp Puppeteer
Evolution API WhatsApp (REST) API REST de terceros

Provider Baileys en Detalle

Es el más popular por ser gratuito. Permite usar WhatsApp Web para automatizar.

```typescript
import { createProvider } from '@builderbot/bot';
import { BaileysProvider } from '@builderbot/provider-baileys';

const adapterProvider = createProvider(BaileysProvider, {
    usePairingCode: true, // Usar código de emparejamiento en lugar de QR
    phoneNumber: '593123456789' // Tu número de WhatsApp
});
```

6. Bases de Datos

El adaptador se pasa como database a createBot. Los oficiales son:

· MemoryDB: Para desarrollo. Los datos se pierden al reiniciar.
· JsonDatabase: Persiste en un archivo JSON local.
· MongoAdapter: Para MongoDB.
· MySqlAdapter: Para MySQL.
· PostgresAdapter: Para PostgreSQL.

7. Novedades y Actualizaciones Relevantes (2025-2026)

· Versión más reciente: v1.3.15 (lanzada el 9 de diciembre de 2025).
· Nuevo proveedor Sherpa: Añadido en versiones recientes.
· Correcciones en sendContacts: Solucionado para el proveedor Meta.
· Mejoras en CLI: Comando pnpm create builderbot@latest robustecido.
· BuilderBot Cloud (SaaS): Versión No-code para crear y gestionar bots de WhatsApp con IA desde una plataforma web.
· Integración Nativa con OpenAI y LangChain: Soportada por el propio framework.

8. Ejemplos de Código Reales

8.1. Flujo de Atención al Cliente con Derivación a Humano

```typescript
import { addKeyword, utils } from '@builderbot/bot';

const flujoAtencion = addKeyword(['atencion', 'agente'])
    .addAnswer('Un asesor se conectará en breve. Por favor, describe tu consulta.', { capture: true },
        async (ctx, { flowDynamic }) => {
            // Notificar al asesor (simplificado, se requiere lógica adicional)
            await flowDynamic(`El usuario ${ctx.from} necesita ayuda con: ${ctx.body}`);
        }
    )
    .addAction(async (_, { endFlow }) => {
        // Se pausa el bot para este usuario
        return endFlow();
    });
```

8.2. Envío de Multimedia Dinámico

```typescript
const flujoMultimedia = addKeyword('foto')
    .addAnswer('Genial, mira esta imagen', {
        media: 'https://picsum.photos/200/300' // URL de la imagen
    });
```

8.3. Uso de Estado para un Proceso de Registro

```typescript
const flujoRegistro = addKeyword('registro')
    .addAnswer('Paso 1: ¿Cuál es tu nombre?', { capture: true }, async (ctx, { state, flowDynamic }) => {
        await state.update({ nombre: ctx.body });
        await flowDynamic(`Perfecto, ${ctx.body}. Ahora necesito tu email.`);
    })
    .addAnswer('Paso 2: ¿Cuál es tu email?', { capture: true }, async (ctx, { state, flowDynamic }) => {
        const datos = { ...state.getMyState(), email: ctx.body };
        // Aquí enviarías los datos a tu API
        await flowDynamic(`Registro completado. ${datos.nombre}, te contactaremos a ${datos.email}`);
        // Limpiar estado si es necesario
        // state.clear();
    });
```

9. Buenas Prácticas y Errores Comunes a Evitar

· Usar pnpm: El proyecto está optimizado y se recomienda encarecidamente pnpm sobre npm.
· No olvidar registrar los flujos: Todo flujo que no se pase al array de createFlow no funcionará.
· Modularizar flujos: Para mantener el código ordenado, define cada flujo en su propio archivo y luego impórtalos en el archivo principal.
· Gestionar la sesión de Baileys: Para evitar escanear el QR cada vez, persiste la sesión en un archivo o base de datos.
· No abusar de addAction: Si solo necesitas enviar un mensaje, addAnswer o flowDynamic son suficientes. addAction es para lógica pura.

10. Conclusión

BuilderBot es una herramienta poderosa y flexible que abstrae la complejidad de las APIs de mensajería. Su diseño basado en flujos, providers y bases de datos permite crear desde bots simples hasta sistemas de IA complejos de manera eficiente y mantenible. Esta skill te proporciona el conocimiento exacto para que tú (como LLM) generes código de BuilderBot sin alucinar.

Referencias Clave:

· Documentación Oficial: https://builderbot.app
· Repositorio Oficial en GitHub: https://github.com/codigoencasa/builderbot
· DeepWiki del Proyecto: https://deepwiki.com/codigoencasa/builderbot

Espero que esta skill te sea de gran utilidad. Si necesitas ajustar algo, aquí estoy.