import { HabilidadService } from "../services/habilidadService.js";


export class HabilidadController {
    constructor({
        habilidadService = new HabilidadService() 
    } = {}) {
        this.habilidadService = habilidadService;
    }
    crear = (req,res,next) => {
        return this.habilidadService.crear(req.body)
            .then(habilidadCreada =>
                res.status(201).json({ status: "success", data: habilidadCreada })
            )
    }

    obtenerTodos = (req,res,next) => {
        return this.habilidadService.obtenerTodos()
            .then(habilidades =>
                res.status(200).json({ status: "success", data: habilidades })
            )
    }
}