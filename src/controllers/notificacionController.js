import { NotificacionService } from "../services/notificacionService.js";
import { leerPaginacion } from "./paginacion.js";


export class NotificacionController {
    constructor({
        notificacionService = new NotificacionService()
    } = {}) {
        this.notificacionService = notificacionService;
    }

    obtenerPorColaboradora = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        return this.notificacionService.obtenerPorColaboradora(req.params.cuentaGit, page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    obtenerPorColectivo = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        return this.notificacionService.obtenerPorColectivo(req.params.id, page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    marcarLeidaDeColaboradora = (req,res,next) => {
        return this.notificacionService.marcarLeidaDeColaboradora(req.params.cuentaGit, req.params.id_notificacion)
            .then(notificacion =>
                res.status(200).json({ status: "success", data: notificacion })
            )
    }

    marcarLeidaDeColectivo = (req,res,next) => {
        return this.notificacionService.marcarLeidaDeColectivo(req.params.id, req.params.id_notificacion)
            .then(notificacion =>
                res.status(200).json({ status: "success", data: notificacion })
            )
    }
}
