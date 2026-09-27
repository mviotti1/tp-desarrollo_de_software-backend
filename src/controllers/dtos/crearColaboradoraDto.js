import { z } from 'zod'

export const colaboradoraSchema = z.object({
    nombreFantasia: z.string(),
    cuentaGit: z.string(),
    nombre: z.string().optional(),
    apellido: z.string().optional(),
    habilidades: z.array(z.string() /* desp poner habilidad*/),
    pronombres: z.array(z.string()).optional(),
    presentacion: z.string().optional(),
}).strict()