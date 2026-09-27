import { ColaboradoraService } from "../services/colaboradoraService.js";
import { BadRequestError } from "../errors/AppError.js"
import { colaboradoraSchema } from "./dtos/crearColaboradoraDto.js"


export class ColaboradoraController {
    constructor({
        colaboradoraService = new ColaboradoraService() 
    } = {}) {
        this.colaboradoraService = colaboradoraService;
    }
    create = async (req,res,next) => {
            try {
                const datosColaboradora = this.extraerYValidarBodyColaboradora(req.body)
                const colaboradoraCreada = this.colaboradoraService.create(datosColaboradora)
    
                return res.status(201).json({ status: "success", data: colaboradoraCreada })
            } catch (error) {
                return next(error)
            }
        }
    
        extraerYValidarBodyColaboradora(body) {
            const resultado = colaboradoraSchema.safeParse(body)
            if(resultado.error){
                throw new BadRequestError("Datos inválidos", resultado.error.issues)
            }
    
            /*ACA IRIAN MAS VALIDACIONES DE CONTROLLER ENTIENDO*/
            
            return resultado.data
        }
}