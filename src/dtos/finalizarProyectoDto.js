import { z } from 'zod'

export const finalizarProyectoSchema = z.object({
    "finalizado": z.boolean(),
}).strict()