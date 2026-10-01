import { ProyectoService } from "../services/proyectoService.js";

export class ProyectoController {
    constructor({
        proyectoService = new ProyectoService() 
    } = {}) {
        this.proyectoService = proyectoService;
    }
    create = async (req,res,next) => {
        try {
            const proyectoCreado = this.proyectoService.create(req.body)

            return res.status(201).json({ status: "success", data: proyectoCreado })
        } catch (error) {
            return next(error)
        }
    }
}
