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

    validarExistenciaHabilidades(codigos = []) {
        return this.habilidadRepository.obtenerPorCodigos(codigos)
            .then(encontradas => {
                const codigosEncontrados = encontradas.map(habilidad => habilidad.codigo)
                const faltantes = codigos.filter(codigo => !codigosEncontrados.includes(codigo))
                if(faltantes.length > 0){
                    throw new BadRequestError(`No existen las habilidades: ${faltantes.join(', ')}`)
                }
            })
    }

    obtenerTodos(){
        return this.habilidadRepository.obtenerTodos()
    }
}