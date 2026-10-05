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

    establecerColaboracion = (req,res,next) => {
        const id = req.params.id
        return this.proyectoService.establecerColaboracion(id, req.body)
            .then(proyectoAColaborar =>
                res.status(201).json({ status : "succes", data: proyectoAColaborar })
            )
    }
}
