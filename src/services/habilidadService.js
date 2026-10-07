import { Habilidad } from "../domain/habilidad.js"
import { habilidadRepositoryCompartido } from "../repositories/habilidadRepository.js";
import { BadRequestError } from "../errors/AppError.js"

export class HabilidadService {
    constructor({
        habilidadRepository = habilidadRepositoryCompartido //Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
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

    //valida una lista completa de codigos, usado al crear proyectos y colaboradoras
    validarExistencia(codigosHabilidad) {
        return Promise.all(
            codigosHabilidad.map(codigo =>
                this.existeHabilidad(codigo)
                    .then(existe => {
                        if(!existe){
                            throw new BadRequestError(`No existe la habilidad con código ${codigo}`)
                        }
                    })
            )
        )
    }

   

    obtenerTodos(){
        return this.habilidadRepository.obtenerTodos()
    }
}