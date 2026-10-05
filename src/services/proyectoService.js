import { Proyecto } from "../domain/proyecto.js"
import { HabilidadService } from "../services/habilidadService.js"
import { ProyectoRepository } from "../repositories/ProyectoRepository.js";
import { BadRequestError } from "../errors/AppError.js";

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
    establecerColaboracion(id, cuentaGitColaboradora){
        const proyecto = this.proyectoRepository.obtenerPorId(id)
            .then(() => {

            }
            )
            .catch(error => {
                throw new BadRequestError('El proyecto no existe', error.)
            })
    }
}
