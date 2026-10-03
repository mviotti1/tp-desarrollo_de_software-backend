//import { colectivo } from "../domain/colectivo"

import { ColectivoService } from "../services/colectivoService.js";


export class ColectivoController {
    constructor({
        colectivoService = new ColectivoService() 
    } = {}) {
        this.colectivoService = colectivoService;
    }
    create = async (req,res,next) => {
        try {
            const colectivoCreado = await this.colectivoService.create(req.body)

            return res.status(201).json({ status: "success", data: colectivoCreado })
        } catch (error) {
            return next(error)
        }
    }
}

