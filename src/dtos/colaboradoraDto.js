import { z } from 'zod'

export const colaboradoraSchema = z.object({
    nombreFantasia: z.string(),
    cuentaGit: z.string(),
    nombre: z.string().optional(),
    apellido: z.string().optional(),
    habilidades: z.array(z.string()).min(1),//El front conoce codigo, por lo tanto nos llega el codigo de la habilidad
    pronombres: z.array(z.string()).optional(),
    presentacion: z.string().optional(),
    aceptaNotificaciones: z.boolean(),
    //si no manda usuario se loguea con su cuentaGit (ver colaboradoraService.nombreDeUsuarioDe)
    usuario: z.string().trim().min(1).optional(),
    password: z.string().min(8),
}).strict()