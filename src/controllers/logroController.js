import { LogroService } from "../services/logroService.js";

export class LogroController {
    constructor({
        logroService = new LogroService()
    } = {}) {
        this.logroService = logroService;
    }

    crear = (req,res,next) => {
        return this.logroService.crear(req.usuario.id, req.params.id_proyecto, req.body)
            .then(logroCreado =>
                res.status(201).json({ status: "success", data: logroCreado })
            )
    }

    obtenerPorProyecto = (req,res,next) => {
        return this.logroService.obtenerPorProyecto(req.params.id_proyecto)
            .then(logros =>
                res.status(200).json({ status: "success", data: logros })
            )
    }

    actualizar = (req,res,next) => {
        return this.logroService.actualizar(req.usuario.id, req.params.id_proyecto, req.params.id_logro, req.body)
            .then(logroActualizado =>
                res.status(200).json({ status: "success", data: logroActualizado })
            )
    }

    eliminar = (req,res,next) => {
        return this.logroService.eliminar(req.usuario.id, req.params.id_proyecto, req.params.id_logro)
            .then(logroEliminado =>
                res.status(200).json({ status: "success", data: logroEliminado })
            )
    }
}
