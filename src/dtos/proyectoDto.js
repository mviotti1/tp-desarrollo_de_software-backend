import { z } from 'zod'

export const colaboradoraSchema = z.object({
    titulo: z.string(),
    descripcion: z.string(),
    tipoCompromiso: z.object(
        {
            tipo: z.enum(['horas_totales','horas_semanales','horas_mensuales']),
            horas: z.int()
        }
    ),
    habilidades: z.array(z.string()), //El front conoce codigo, por lo tanto nos llega el codigo de la habilidad
    modalidadColaboracion: z.enum(['gratuita','incentivada','contratacion'])
}).strict()