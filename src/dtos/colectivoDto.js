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

/*
el PUT es un reemplazo total, pero no de todo el colectivo: se derivan los campos editables
del schema de alta para que el enum de tipo quede definido en un solo lugar.
se omiten usuario y password porque las credenciales viven en otra coleccion y el PUT no las
toca, y nombre porque las notificaciones ya emitidas lo guardan copiado en su texto (ver
notificacion.deMensaje): renombrar dejaria avisos historicos sin forma de re-renderizarse.
el .strict() del schema base sobrevive al omit, asi que mandar alguno de los tres da 400
*/
export const ColectivoUpdateSchema = ColectivoSchema.omit({
    nombre: true,
    usuario: true,
    password: true
})
