import { MensajeService } from "../services/mensajeService.js";
import { leerPaginacion } from "./paginacion.js";
import { ROL_COLECTIVO } from "../domain/usuario.js";


export class MensajeController {
    constructor({
        mensajeService = new MensajeService()
    } = {}) {
        this.mensajeService = mensajeService;
    }

    crear = (req,res,next) => {
        return this.mensajeService.crear(req.usuario.id, req.body)
            .then(mensajeCreado =>
                res.status(201).json({ status: "success", data: mensajeCreado })
            )
    }

    //cada uno ve su mensajeria: el rol del token decide cual de las dos consultas se hace
    obtenerTodos = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        const pagina = req.usuario.rol === ROL_COLECTIVO
            ? this.mensajeService.obtenerPorColectivo(req.usuario.id, page, limit, req.query.q)
            : this.mensajeService.obtenerPorColaboradora(req.usuario.cuentaGit, page, limit, req.query.q)

        return pagina
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }
}
