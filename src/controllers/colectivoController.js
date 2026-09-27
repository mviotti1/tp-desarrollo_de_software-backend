//import { colectivo } from "../domain/colectivo"

import { ColectivoService } from "../services/colectivoService.js";
import { z } from 'zod'
import { BadRequestError } from "../errors/AppError.js"


const colectivoSchema = z.object({//esto despues lo cmabiamos todo pero lod ejo para a tenerlo
    nombre : z.string(),
    descripcion : z.string(),
    ubicacion : z.string(),
    tipo : z.string(),
}).strict()

export class ColectivoController {
    constructor({
        colectivoService = new ColectivoService() 
    } = {}) {
        this.colectivoService = colectivoService;
    }
    create = async (req,res,next) => {
        try {
            const datosColectivo = this.extraerYValidarBodyColectivo(req.body)
            const colectivoCreado = this.colectivoService.create(datosColectivo)

            return res.status(201).json({ status: "success", data: colectivoCreado })
        } catch (error) {
            return next(error)
        }
    }

    extraerYValidarBodyColectivo(body) {
        const resultado = colectivoSchema.safeParse(body)
        if(resultado.error){
            throw new BadRequestError("Datos inválidos", resultado.error.issues)
        }

        /*ACA IRIAN MAS VALIDACIONES DE CONTROLLER ENTIENDO*/
        
        return resultado.data
    }
}

