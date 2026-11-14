import { MensajeService } from "../services/mensajeService.js";
import { leerPaginacion } from "./paginacion.js";


export class MensajeController {
    constructor({
        mensajeService = new MensajeService()
    } = {}) {
        this.mensajeService = mensajeService;
    }

    crear = (req,res,next) => {
        return this.mensajeService.crear(req.body)
            .then(mensajeCreado =>
                res.status(201).json({ status: "success", data: mensajeCreado })
            )
    }

    obtenerTodos = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        return this.mensajeService.obtenerTodos(page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }
}
