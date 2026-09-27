//import { colectivo } from "../domain/colectivo"

import { ColectivoService } from "../services/colectivoService.js";
// import { z } from 'zod'
//import { BadRequestError } from "../errors/AppError.js"


/*LO COMENTO HASTA QUE SRE USE PARA QUE NO TIRE ERROR
const colectivoSchema = z.object({//esto despues lo cmabiamos todo pero lod ejo para a tenerlo
    nombre : z.string(),
    descripcion : z.string(),
    ubicacion : z.string(),
    tipo : z.string(),
}).strict()*/

export class ColectivoController {
    constructor({
        colectivoService = new ColectivoService() 
    } = {}) {
        this.colectivoService = colectivoService;
    }
    create = async (req,res,next) => {
        try {
                //aca ya iria para extraer paginacion + llamar al service + alguna validacion mas
        } catch (error) {
            return next(error)
        }
    }
}
