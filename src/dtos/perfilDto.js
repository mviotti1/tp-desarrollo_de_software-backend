import { z } from 'zod'

export const PerfilSchema = z.object({
    descripcion: z.string(),
    tipoCompromiso: z.object(
        {
            tipo: z.enum(['horas_totales','horas_semanales','horas_mensuales']),
            horas: z.int()
        }
    ),
    habilidadesRequeridas: z.array(z.string()), //El front conoce codigo, por lo tanto nos llega el codigo de la habilidad
    habilidadesOpcionales: z.array(z.string()),
    modalidadColaboracion: z.enum(['gratuita','incentivada','contratacion']),
    estadoPostulaciones: z.enum(['abiertas','cerradas']).default('abiertas'),
    fechaFinPostulaciones: z.coerce.date().optional(),
    //opcional: un perfil sin cantidadColaboradoras no tiene tope de colaboradoras
    cantidadColaboradoras: z.int().min(1).optional()
}).strict()