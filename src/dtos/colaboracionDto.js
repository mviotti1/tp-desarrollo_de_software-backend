import { z } from 'zod'

export const ColaboracionSchema = z.object({
    proyectoId: z.string(), //el _id del proyecto en mongo
    cuentaGit: z.string(), //la colaboradora se identifica por su cuenta git
    anonima: z.boolean().default(false),
}).strict()
