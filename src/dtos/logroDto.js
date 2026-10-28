import { z } from 'zod'

export const LogroSchema = z.object({
    porcentajeConcrecion: z.number().min(0).max(100),
    hitos: z.string().optional(),
    enlaceSistema: z.string().optional(),
    enlaceCodigoFuente: z.string().optional(),
    fecha: z.coerce.date().optional(),
}).strict()

export const LogroUpdateSchema = LogroSchema.partial()
