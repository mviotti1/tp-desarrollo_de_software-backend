import { z } from 'zod'

export const ColectivoSchema = z.object({
    nombre : z.string(),
    descripcion : z.string(),
    ubicacion : z.object({idLocalidad: z.string(),direccion: z.string()}),
    tipo : z.enum(['fundacion','asociacion barrial','ONG', 'asamblea']),
    //el registro es tambien el alta de las credenciales: con estas dos se loguea despues
    usuario : z.string().trim().min(1),
    password : z.string().min(8)
}).strict()