import { addKeyword } from '@builderbot/bot';

/**
 * Flujo de Catálogo de Servicios Premium
 */
export const flowCatalogo = addKeyword(['1', 'catalogo', 'servicios', 'que hacen'])
    .addAnswer(
        [
            '📋 ✨ **Nuestros Servicios Especializados** ✨',
            'Basado en nuestro catálogo oficial de atención:',
            '',
            '🦷 **Ortodoncia Avanzada (¡Todo Incluido!):**',
            '   Incluye: Radiografía, Fotos de diagnóstico intraorales/extraorales, Limpieza previa, Restauraciones e Instalación completa de brackets.',
            '',
            '✨ **Blanqueamiento Premium / Sonrisa Radiante:**',
            '   Tratamientos estéticos de última generación para aclarar tus dientes de forma segura en una sola sesión.',
            '',
            '🧼 **Limpieza General y Prevención:**',
            '   Remoción de sarro con ultrasonido y profilaxis profunda.',
            '',
            '🏥 **Blanqueamiento - Prótesis & Cirugía:**',
            '   Diseño de sonrisa integral y rehabilitación oral compleja.',
            '',
            '👉 Si deseas reservar una valoración para cualquiera de estos servicios, responde escribiendo **2** o la palabra **Agendar** 📅'
        ],
        { delay: 1000 }
    );

/**
 * Flujo de Ubicación y Horarios Reales
 */
export const flowUbicacion = addKeyword(['3', 'ubicacion', 'donde', 'horario', 'direccion'])
    .addAnswer(
        [
            '📍 **Nuestra Ubicación Exacta:**',
            'Nos encontramos en la ciudad de Quito, en la dirección:',
            '🏠 **Av. General Vicente de Aguirre N26c, Quito, Ecuador**.',
            '*(Cerca de la zona centro-norte, de fácil acceso)*',
            '',
            '🕒 **Horarios de Atención Clínica:**',
            '• Lunes a Viernes: 09:00 AM - 07:00 PM',
            '• Sábados: 09:00 AM - 02:00 PM',
            '',
            '🚗 *Contamos con espacios de parqueadero seguro para tu completa tranquilidad en tu consulta dental.* 🦷✨'
        ],
        { delay: 1000 }
    );
