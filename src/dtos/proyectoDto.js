import { z } from 'zod'

export const ProyectoSchema = z.object({
    titulo: z.string(),
    descripcion: z.string(),
    perfilesRequeridos : z.array(z.string()) //por ahora puse que se ingrese la descripcion, pero creo que seria mas conveniente despues usar el _id de mongo
}).strict()