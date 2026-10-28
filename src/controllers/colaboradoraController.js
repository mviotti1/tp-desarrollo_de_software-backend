import { ColaboradoraService } from "../services/colaboradoraService.js";

export class ColaboradoraController {
    constructor({
        colaboradoraService = new ColaboradoraService() 
    } = {}) {
        this.colaboradoraService = colaboradoraService;
    }
    crear = (req, res, next) => {
    return this.colaboradoraService.crear(req.body)
        .then(colaboradoraCreada =>
            res.status(201).json({ status: "success", data: colaboradoraCreada })
        )
    }


    obtenerTodos = (req,res,next) => {
        return this.colaboradoraService.obtenerTodos(req.query.id_perfil)
            .then(colaboradoras =>
                res.status(200).json({ status: "success", data: colaboradoras })
            )
    }
}