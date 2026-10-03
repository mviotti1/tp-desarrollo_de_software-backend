import { ProyectoService } from "../services/proyectoService.js";

export class ProyectoController {
    constructor({
        proyectoService = new ProyectoService() 
    } = {}) {
        this.proyectoService = proyectoService;
    }
    create = async (req,res,next) => {
        try {
            const proyectoCreado = await this.proyectoService.create(req.body) // el await va pq mongoose es asincrono

            return res.status(201).json({ status: "success", data: proyectoCreado })
        } catch (error) {
            return next(error)
        }
    }
}
