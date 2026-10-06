import { z } from 'zod'

export const ColectivoSchema = z.object({
    nombre : z.string(),
    descripcion : z.string(),
    ubicacion : z.string().optional(),
    tipo : z.enum(['fundacion','asociacion barrial','ONG', 'asamblea'])
}).strict()