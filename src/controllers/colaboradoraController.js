import { ColaboradoraService } from "../services/colaboradoraService.js";

export class ColaboradoraController {
    constructor({
        colaboradoraService = new ColaboradoraService() 
    } = {}) {
        this.colaboradoraService = colaboradoraService;
    }
    create = async (req,res,next) => {
            try {
                const colaboradoraCreada =  await this.colaboradoraService.create(req.body)
    
                return res.status(201).json({ status: "success", data: colaboradoraCreada })
            } catch (error) {
                return next(error)
            }
        }
}