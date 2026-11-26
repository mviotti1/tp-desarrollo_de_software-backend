import { Habilidad } from "../domain/habilidad.js"
import { HabilidadRepository } from "../repositories/habilidadRepository.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js"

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
                    .then(habilidad => this.toDTO(habilidad))
            })
    }

    validarHabilidad(datosHabilidad) {
        return this.existeHabilidad(datosHabilidad.codigo)
            .then(existe => {
                if(existe){
                    throw new ConflictError(`La habilidad con código ${datosHabilidad.codigo} ya existe`)
                }
            })
    }

    existeHabilidad(codigoHabilidad) {
        return this.habilidadRepository.obtener(codigoHabilidad)
            .then(habilidad => Boolean(habilidad))
    }

    /*
    valida una lista de codigos y devuelve los _id correspondientes, en una sola consulta.
    el front conoce los codigos, pero los schemas guardan referencias, asi que la traduccion
    la hace el service. usado al crear perfiles y colaboradoras
    */
    resolverCodigos(codigosHabilidad) {
        return this.habilidadRepository.obtenerPorCodigos(codigosHabilidad)
            .then(habilidades => {
                const codigo_encontrados = habilidades.map(habilidad => habilidad.codigo)
                const codigo_faltantes = codigosHabilidad.filter(codigo => !codigo_encontrados.includes(codigo))
                if(codigo_faltantes.length > 0){
                    throw new NotFoundError(`No existen las habilidades con código ${codigo_faltantes.join(", ")}`)
                }
                return habilidades.map(habilidad => habilidad._id)
            })
    }

    //para la busqueda por texto: las habilidades cuyo titulo coincide con la regex
    idsPorTitulo(regex){
        return this.habilidadRepository.idsPorTitulo(regex)
    }

    obtenerTodos(){
        return this.habilidadRepository.obtenerTodos()
            .then(habilidades => habilidades.map(habilidad => this.toDTO(habilidad)))
    }

    toDTO(habilidad){
        return {
            _id: habilidad._id,
            titulo: habilidad.titulo,
            codigo: habilidad.codigo,
            descripcion: habilidad.descripcion,
        }
    }
}
