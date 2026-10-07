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

    crearProyecto = (req,res,next) => {
        return this.colectivoService.crearProyecto(req.params.id, req.body)
            .then(proyectoCreado =>
                res.status(201).json({ status: "success", data: proyectoCreado })
            )
    }

    cambiarEstadoProyecto = (req, res, next) => {
        return this.colectivoService.cambiarEstadoProyecto(req.params.id, req.params.id_proyecto, req.body)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }

    obtenerColaboraciones = (req,res,next) => {
        return this.colectivoService.obtenerColaboraciones(req.params.id, req.id_proyecto)
            .then(colaboraciones => 
                res.status(200).json({ status : "success", data: colaboraciones })
            )
    }
}

