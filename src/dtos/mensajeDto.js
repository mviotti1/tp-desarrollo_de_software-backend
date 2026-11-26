import { z } from 'zod'

//el colectivo que envia sale del token: en el body va a quien le escribe y que le dice
export const MensajeSchema = z.object({
    id_colaboradora: z.string(), //el _id, que es lo que devuelve la busqueda de colaboradoras
    contenido: z.string(),
}).strict()
