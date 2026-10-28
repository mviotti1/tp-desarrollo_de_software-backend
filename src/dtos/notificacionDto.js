import { z } from 'zod'

export const notificacionSchema = z.object({
    emisor : z.object({
        id : z.string(),
        tipo : z.enum(['Colectivo']),
    }).strict(),
    receptor : z.object({
        id : z.string(),
        tipo : z.enum(['Colaboradora']),
    }).strict(),
    mensaje : z.string(),
}).strict()