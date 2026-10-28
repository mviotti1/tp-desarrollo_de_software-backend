import { z } from 'zod'

export const ProyectoSchema = z.object({
    titulo: z.string(),
    descripcion: z.string(),
    perfilesRequeridos : z.array(z.string()).default([]) //los _id de perfiles ya creados con POST /perfiles
}).strict()