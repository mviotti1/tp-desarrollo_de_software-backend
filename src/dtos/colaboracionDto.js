import { z } from 'zod'

export const ColaboracionSchema = z.object({
    proyectoId: z.int(),
    cuentaGit: z.string() //la colaboradora se identifica por su cuenta git
}).strict()
