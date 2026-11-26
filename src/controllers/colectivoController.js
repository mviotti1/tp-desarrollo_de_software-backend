//import { colectivo } from "../domain/colectivo"

import { ColectivoService } from "../services/colectivoService.js";
import { leerPaginacion } from "./paginacion.js";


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
        const { page, limit } = leerPaginacion(req.query)
        return this.colectivoService.obtenerTodos(page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    obtenerPorId = (req,res,next) => {
        return this.colectivoService.obtenerPorId(req.params.id)
            .then(colectivo =>
                res.status(200).json({ status: "success", data: colectivo })
            )
    }

    obtenerProyectos = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        return this.colectivoService.obtenerProyectos(req.params.id, page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    /*
    el dueño sale del token y nunca del body: el :id solo dice que recurso se edita, y el
    service es el que compara los dos y corta con 403 si no coinciden
    */
    modificar = (req,res,next) => {
        return this.colectivoService.modificar(req.usuario.id, req.params.id, req.body)
            .then(colectivoModificado =>
                res.status(200).json({ status: "success", data: colectivoModificado })
            )
    }

    crearProyecto = (req,res,next) => {
        return this.colectivoService.crearProyecto(req.usuario.id, req.body)
            .then(proyectoCreado =>
                res.status(201).json({ status: "success", data: proyectoCreado })
            )
    }

    cambiarEstadoProyecto = (req, res, next) => {
        return this.colectivoService.cambiarEstadoProyecto(req.usuario.id, req.params.id_proyecto, req.body)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }
}

