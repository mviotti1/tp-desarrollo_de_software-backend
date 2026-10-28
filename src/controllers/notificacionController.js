import { NotificacionService } from "../services/notificacionService.js";


export class NotificacionController {
    constructor({
        notificacionService = new NotificacionService()
    } = {}) {
        this.notificacionService = notificacionService;
    }
    crear = (req,res,next) => {
        return this.notificacionService.crear(req.body)
            .then(notificacionCreada =>
                res.status(201).json({ status: "success", data: notificacionCreada })
            )
    }

    cambiarEstado = (req,res,next) => {
        return this.notificacionService.cambiarEstado(req.params.id, req.body)
            .then(notificacion =>
                res.status(200).json({ status: "success", data: notificacion })
            )
    }

    obtenerPorColaboradora = (req,res,next) => {
        return this.notificacionService.obtenerPorColaboradora(req.params.cuentaGit)
            .then(notificaciones =>
                res.status(200).json({ status: "success", data: notificaciones })
            )
    }
}
