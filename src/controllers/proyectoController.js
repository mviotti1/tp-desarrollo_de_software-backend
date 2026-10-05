import { ProyectoService } from "../services/proyectoService.js";

export class ProyectoController {
    constructor({
        proyectoService = new ProyectoService() 
    } = {}) {
        this.proyectoService = proyectoService;
    }
    crear = (req,res,next) => {
        return this.proyectoService.crear(req.body)
            .then(proyectoCreado =>
                res.status(201).json({ status: "success", data: proyectoCreado })
            )
    }

    obtenerTodos = (req,res,next) => {
        //desp hagamos lo de paginacion en todos
        return this.proyectoService.obtenerTodos()
            .then(proyectos =>
                res.status(200).json({ status: "success", data: proyectos })
            )
    }

}
