import { z } from 'zod'

export const PostulacionSchema = z.object({
    habilidades: z.array(z.string()).min(1),//El front conoce codigo, por lo tanto nos llega el codigo de la habilidad
    cuentaGit: z.string().trim().min(1),
    //si la contribucion figura publicamente o no: viaja aca y se aplica a la colaboracion
    anonima: z.boolean().default(false)
}).strict()

export const CambiarEstadoPostulacion = z.object({
    estado: z.enum(['aceptada','rechazada'])
}).strict()
