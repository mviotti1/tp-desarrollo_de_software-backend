import { z } from 'zod'

//la cuentaGit no esta en el body a proposito: quien se postula sale del token
export const PostulacionSchema = z.object({
    habilidades: z.array(z.string()).min(1),//El front conoce codigo, por lo tanto nos llega el codigo de la habilidad
    //si la contribucion figura publicamente o no: viaja aca y se aplica a la colaboracion
    anonima: z.boolean().default(false)
}).strict()

export const CambiarEstadoPostulacion = z.object({
    estado: z.enum(['aceptada','rechazada'])
}).strict()
