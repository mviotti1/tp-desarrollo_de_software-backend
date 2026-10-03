import { Proyecto } from "../domain/proyecto.js"
import { HabilidadService } from "../services/habilidadService.js"
import { ProyectoRepository } from "../repositories/ProyectoRepository.js";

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
                    datosProyecto.modalidadColaboracion
                )
                return this.proyectoRepository.guardar(proyecto)
            })
    }

    validarProyecto(datosProyecto) {
        return this.habilidadService.validarExistenciaHabilidades(datosProyecto.habilidades)
    }

    obtenerTodos(){
        return this.proyectoRepository.obtenerTodos()
    }
}
