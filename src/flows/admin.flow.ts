import { addKeyword } from '@builderbot/bot';
import { dbService } from '../services/db.service.js';

/**
 * Flujo de Administrador: Envío proactivo del recordatorio de 24 horas
 */
export const flowAdminAlerta = addKeyword('/simular-alerta')
    .addAction(async (ctx, { provider }) => {
        const users = dbService.getUsers();
        // Buscamos tu propio registro de teléfono para el envío del test en el chat activo
        const user = users.find(u => u.phone === ctx.from) || { name: 'Estimado Paciente' };

        const mensajeAlerta = [
            `🔔 **RECORDATORIO DE CITA AUTOMÁTICO**`,
            '━━━━━━━ 🦷 ━━━━━━━',
            `Hola **${user.name}**, te saludamos de **OdontoArte**.`,
            `Te recordamos que tienes una cita agendada con nuestro especialista para el día de mañana a las **10:00 AM**. 📅`,
            '━━━━━━━━━━━━━━━━━',
            '',
            'Por favor, confírmanos tu asistencia respondiendo directamente a este mensaje:',
            '✅ Responde *1* para **Confirmar Asistencia**',
            '❌ Responde *2* para **Reagendar / Cancelar**'
        ].join('\n');

        // Obtenemos la instancia nativa del socket de Baileys
        const sock = provider.getInstance();
        
        // Disparamos el mensaje de forma externa y proactiva al JID del chat actual
        await sock.sendMessage(ctx.key.remoteJid, { text: mensajeAlerta });
    });
