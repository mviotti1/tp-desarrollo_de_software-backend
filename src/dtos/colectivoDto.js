import { z } from 'zod'

export const ColectivoSchema = z.object({//esto despues lo cmabiamos todo pero lod ejo para a tenerlo
    nombre : z.string(),
    descripcion : z.string(),
    ubicacion : z.string(),
    tipo : z.string(),
}).strict()