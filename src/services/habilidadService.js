import { Habilidad } from "../domain/habilidad.js"
import { HabilidadRepository } from "../repositories/habilidadRepository.js";
import { BadRequestError } from "../errors/AppError.js"

export class HabilidadService {
    constructor({
        habilidadRepository = new HabilidadRepository()
    } = {}) {
        this.habilidadRepository = habilidadRepository;
    }

    create(datosHabilidad) {
        const codigo=datosHabilidad.titulo.trim().replaceAll(" ", "_")
        if(this.existeHabilidad(codigo)) {
            throw new BadRequestError(`La habilidad con código ${codigo} ya existe`)
        }
        const habilidad = new Habilidad(
            datosHabilidad.titulo,
            codigo,
            datosHabilidad.descripcion
        )
        return this.habilidadRepository.guardar(habilidad)
    }

    existeHabilidad(codigoHabilidad) {
        return this.habilidadRepository.obtener(codigoHabilidad)
    }

    validarDatosHabilidad(/*datosHabilidad*/) {
        /* ACA IRIAN VALIDACIONES xd*/

    }
}