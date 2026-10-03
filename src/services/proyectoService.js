import { Proyecto } from "../domain/proyecto.js"
import { HabilidadService } from "../services/habilidadService.js"
import { ProyectoRepository } from "../repositories/ProyectoRepository.js";
import { BadRequestError } from "../errors/AppError.js"

export class ProyectoService {
    constructor({
        proyectoRepository = new ProyectoRepository(),
        habilidadService = new HabilidadService()
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.habilidadService = habilidadService;
    }

    create(datosProyecto) {
        this.validarDatosProyecto(datosProyecto)
        const proyecto = new Proyecto(
            datosProyecto.titulo,
            datosProyecto.descripcion,
            datosProyecto.tipoCompromiso,
            datosProyecto.habilidades,
            datosProyecto.modalidadColaboracion
        )
        return this.proyectoRepository.guardar(proyecto)
    }

    validarDatosProyecto(datosProyecto) {
        datosProyecto.habilidades.forEach(habilidad => {
            if(!this.habilidadService.existeHabilidad(habilidad)){
                throw new BadRequestError(`La habilidad con código ${habilidad} no existe`)
            }
        })

    }
}
