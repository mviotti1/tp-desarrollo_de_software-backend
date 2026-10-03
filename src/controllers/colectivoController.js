//import { colectivo } from "../domain/colectivo"

import { ColectivoService } from "../services/colectivoService.js";


export class ColectivoController {
    constructor({
        colectivoService = new ColectivoService() 
    } = {}) {
        this.colectivoService = colectivoService;
    }
    crear = (req,res,next) => {
        return this.colectivoService.crear(req.body)
            .then(colectivoCreado =>
                res.status(201).json({ status: "success", data: colectivoCreado })
            )
    }

    obtenerTodos = (req,res,next) => {
        return this.colectivoService.obtenerTodos()
            .then(colectivos =>
                res.status(200).json({ status: "success", data: colectivos })
            )
    }
}

