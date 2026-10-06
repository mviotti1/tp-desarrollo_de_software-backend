import { Proyecto } from "../domain/proyecto.js"
import { HabilidadService } from "../services/habilidadService.js"
import { proyectoRepositoryCompartido } from "../repositories/proyectoRepository.js";
import { BadRequestError } from "../errors/AppError.js";

export class ProyectoService {
    constructor({
        proyectoRepository = proyectoRepositoryCompartido,//Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
        habilidadService = new HabilidadService()
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.habilidadService = habilidadService;
    }

    crear(datosProyecto, colectivo) {
        return this.validarProyecto(datosProyecto)
            .then(() => {
                const proyecto = new Proyecto(
                    datosProyecto.titulo,
                    datosProyecto.descripcion,
                    datosProyecto.tipoCompromiso,
                    datosProyecto.habilidades,
                    datosProyecto.modalidadColaboracion,
                    this.proyectoRepository.generarId(),
                    colectivo.nombre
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
                    throw new BadRequestError(`No existe el proyecto con id ${proyectoId}`)
                }
                return proyecto
            })
    }
}
