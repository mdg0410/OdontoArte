import { addKeyword, EVENTS } from '@builderbot/bot';
import { dbService } from '../services/db.service.js';
import { redisService } from '../services/redis.service.js';

/**
 * Flujo de Agendamiento Principal
 */
export const flowAgendar = addKeyword(['2', 'agendar', 'cita', 'turno'])
    .addAction(async (ctx, { flowDynamic, state, gotoFlow }) => {
        const users = dbService.getUsers();
        const user = users.find(u => u.phone === ctx.from);

        if (user) {
            // Si ya existe, cargamos sus datos al estado nativo y saltamos directo a la agenda
            await state.update({ name: user.name, dni: user.dni, registered: true });
            return gotoFlow(flowSeleccionFecha);
        } else {
            await flowDynamic('Notamos que es tu primera vez en **OdontoArte**. ✨');
            await flowDynamic('Para procesar tu reserva de forma segura, necesitamos un par de datos rápidos.');
        }
    })
    .addAnswer(
        '¿Cuál es tu **Nombre Completo**? 👤',
        { capture: true, delay: 500 },
        async (ctx, { state, fallBack }) => {
            if (ctx.body.trim().length < 3) return fallBack('Por favor, ingresa un nombre válido.');
            await state.update({ name: ctx.body.trim() });
        }
    )
    .addAnswer(
        'Gracias. Ahora, ingresa tu **Número de Cédula** 🆔',
        { capture: true, delay: 500 },
        async (ctx, { state, fallBack, gotoFlow }) => {
            const dniStr = ctx.body.trim();
            if (dniStr.length < 10) return fallBack('La cédula en Ecuador debe tener 10 dígitos. Inténtalo de nuevo:');
            
            const currentState = state.getMyState();
            const userData = { name: currentState.name, dni: dniStr, phone: ctx.from };
            
            await state.update({ dni: dniStr, registered: true });
            
            // Simulación del "plus" de Redis guardando la sesión activa
            await redisService.setJson(`session:${ctx.from}`, userData);
            
            // Guardamos en el almacén persistente local
            dbService.saveUser(userData);
            
            return gotoFlow(flowSeleccionFecha);
        }
    );

/**
 * Flujo de Selección de Fecha (Trigger programático seguro mediante EVENTS.ACTION)
 */
export const flowSeleccionFecha = addKeyword(EVENTS.ACTION)
    .addAction(async (ctx, { flowDynamic }) => {
        const agenda = dbService.getAgenda().filter(a => a.available);
        const options = agenda.map((a, i) => `*${i + 1}* 🗓️ ${a.date} a las ${a.time}`).join('\n');
        
        await flowDynamic([
            '📅 **Espacios Disponibles para tu Evaluación:**',
            '',
            options,
            '',
            'Por favor, responde con el **número** de la opción que mejor te convenga.'
        ]);
    })
    .addAnswer(
        '¿Qué espacio prefieres? 🦷',
        { capture: true, delay: 500 },
        async (ctx, { state, flowDynamic, fallBack }) => {
            const agenda = dbService.getAgenda().filter(a => a.available);
            const selection = parseInt(ctx.body.trim()) - 1;

            if (isNaN(selection) || !agenda[selection]) {
                return fallBack('Selección inválida. Elige un número de la lista anterior:');
            }

            const chosen = agenda[selection];
            const currentState = state.getMyState();

            // Marcamos el slot ocupado en el JSON local
            dbService.updateAgenda(chosen.id, false);

            await flowDynamic([
                '✅ ¡Perfecto! Tu cita ha sido agendada con éxito.',
                '',
                '📄 **RESUMEN DE TU RESERVA**',
                '━━━━━━━ 🦷 ━━━━━━━',
                `👤 **Paciente:** ${currentState.name}`,
                `🆔 **Cédula:** ${currentState.dni}`,
                `🦷 **Servicio:** Evaluación Diagnóstica`,
                `📅 **Fecha:** ${chosen.date}`,
                `🕒 **Hora:** ${chosen.time}`,
                '━━━━━━━ 🦷 ━━━━━━━',
                '',
                'Te recordamos asistir 10 minutos antes. ¡Te esperamos en **OdontoArte**! ✨'
            ]);
        }
    );
