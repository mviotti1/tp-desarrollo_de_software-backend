import { z } from 'zod'

//el PATCH solo marca como leida: no hay forma de volver una notificacion a no leida
export const marcarLeidaSchema = z.object({
    leido: z.literal(true),
}).strict()
