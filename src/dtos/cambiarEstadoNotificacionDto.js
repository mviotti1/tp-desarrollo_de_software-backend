import { z } from 'zod'

export const cambiarEstadoNotificacionSchema = z.object({
    estado: z.literal('leida'),
}).strict()
