import { Proyecto } from "../domain/proyecto.js"
import { HabilidadService } from "../services/habilidadService.js"
import { ProyectoRepository } from "../repositories/proyectoRepository.js";
import { NotFoundError } from "../errors/AppError.js";

export class ProyectoService {
    constructor({
        proyectoRepository = new ProyectoRepository(),
        habilidadService = new HabilidadService()
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.habilidadService = habilidadService;
    }

    crear(datosProyecto) {
        return this.validarProyecto(datosProyecto)
            .then(() => {
                const proyecto = new Proyecto(
                    datosProyecto.titulo,
                    datosProyecto.descripcion,
                    datosProyecto.tipoCompromiso,
                    datosProyecto.habilidades,
                    datosProyecto.modalidadColaboracion,
                    this.proyectoRepository.generarId()
                )
                return this.proyectoRepository.guardar(proyecto)
            })
    }

    validarProyecto(datosProyecto) {
        return this.habilidadService.existeHabilidad(datosProyecto.habilidades)
    }

    obtenerTodos(){
        return this.proyectoRepository.obtenerTodos()
    }

    obtenerPorId(proyectoId){
        return this.proyectoRepository.obtenerPorId(proyectoId)
            .then(proyecto => {
                if(!proyecto){
                    throw new NotFoundError(`No existe el proyecto con id ${proyectoId}`)
                }
                return proyecto
            })
    }
}
