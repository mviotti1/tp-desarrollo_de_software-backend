import { ColaboracionService } from "../services/colaboracionService.js";


export class ColaboracionController {
    constructor({
        colaboracionService = new ColaboracionService()
    } = {}) {
        this.colaboracionService = colaboracionService;
    }
    crear = (req,res,next) => {
        return this.colaboracionService.crear(req.body)
            .then(colaboracionCreada =>
                res.status(201).json({ status: "success", data: colaboracionCreada })
            )
    }

    obtenerTodos = (req,res,next) => {
        return this.colaboracionService.obtenerTodos()
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }

    obtenerPorProyecto = (req,res,next) => {
        return this.colaboracionService.obtenerPorProyecto(Number(req.params.id))
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }

    obtenerPorColaboradora = (req,res,next) => {
        return this.colaboracionService.obtenerPorColaboradora(req.params.cuentaGit)
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }
}
