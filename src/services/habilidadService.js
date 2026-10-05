import { Habilidad } from "../domain/habilidad.js"
import { HabilidadRepository } from "../repositories/habilidadRepository.js";
import { BadRequestError } from "../errors/AppError.js"

export class HabilidadService {
    constructor({
        habilidadRepository = new HabilidadRepository()
    } = {}) {
        this.habilidadRepository = habilidadRepository;
    }

    crear(datosHabilidad) {
        datosHabilidad.codigo=datosHabilidad.titulo.trim().replaceAll(" ", "_")
        return this.validarHabilidad(datosHabilidad)
            .then(() => {
                const habilidad = new Habilidad(
                    datosHabilidad.titulo,
                    datosHabilidad.codigo,
                    datosHabilidad.descripcion
                )
                return this.habilidadRepository.guardar(habilidad)
            })
    }

    validarHabilidad(datosHabilidad) {
        return this.existeHabilidad(datosHabilidad.codigo)
            .then(existe => {
                if(existe){
                    throw new BadRequestError(`La habilidad con código ${datosHabilidad.codigo} ya existe`)
                }
            })
    }

    existeHabilidad(codigoHabilidad) {
        return this.habilidadRepository.obtener(codigoHabilidad)
            .then(habilidad => Boolean(habilidad))
    }

   

    obtenerTodos(){
        return this.habilidadRepository.obtenerTodos()
    }
}