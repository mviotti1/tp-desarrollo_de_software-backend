import { z } from 'zod'

export const MensajeSchema = z.object({
    colectivoId: z.string(), //el colectivo que envia el mensaje
    cuentaGit: z.string(), //la colaboradora se identifica por su cuenta git
    contenido: z.string(),
}).strict()
