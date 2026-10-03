import { HabilidadService } from "../services/habilidadService.js";


export class HabilidadController {
    constructor({
        habilidadService = new HabilidadService() 
    } = {}) {
        this.habilidadService = habilidadService;
    }
    create = async (req,res,next) => {
        try {
            const habilidadCreada = await this.habilidadService.create(req.body)

            return res.status(201).json({ status: "success", data: habilidadCreada })
        } catch (error) {
            return next(error)
        }
    }
}