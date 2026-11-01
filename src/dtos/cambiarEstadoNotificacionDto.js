import { z } from 'zod'

export const cambiarEstadoNotificacionSchema = z.object({
    estado: z.enum(['aceptada', 'rechazada']),
}).strict()
