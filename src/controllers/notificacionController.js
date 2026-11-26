import { NotificacionService } from "../services/notificacionService.js";
import { leerPaginacion } from "./paginacion.js";
import { ROL_COLECTIVO } from "../domain/usuario.js";


/*
las notificaciones son individuales, asi que no hay dos rutas sino una: el rol del token
decide a que metodo del service se le pregunta, porque cada dueño se busca distinto (el
colectivo por su _id y la colaboradora por su cuentaGit)
*/
export class NotificacionController {
    constructor({
        notificacionService = new NotificacionService()
    } = {}) {
        this.notificacionService = notificacionService;
    }

    obtenerTodos = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        const pagina = req.usuario.rol === ROL_COLECTIVO
            ? this.notificacionService.obtenerPorColectivo(req.usuario.id, page, limit)
            : this.notificacionService.obtenerPorColaboradora(req.usuario.cuentaGit, page, limit)

        return pagina
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    marcarLeida = (req,res,next) => {
        const notificacion = req.usuario.rol === ROL_COLECTIVO
            ? this.notificacionService.marcarLeidaDeColectivo(req.usuario.id, req.params.id_notificacion)
            : this.notificacionService.marcarLeidaDeColaboradora(req.usuario.cuentaGit, req.params.id_notificacion)

        return notificacion
            .then(notificacion =>
                res.status(200).json({ status: "success", data: notificacion })
            )
    }
}
