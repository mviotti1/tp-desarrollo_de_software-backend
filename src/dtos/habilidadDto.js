import { z } from 'zod'

export const HabilidadSchema = z.object({//esto despues lo cmabiamos todo pero lod ejo para a tenerlo
    titulo : z.string(),// CODIGO NO LO PASAN, LO CREAMOS NOSOTROS
    descripcion : z.string(),
}).strict()
