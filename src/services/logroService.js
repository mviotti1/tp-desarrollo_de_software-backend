import { Logro } from "../domain/logro.js"
import { LogroRepository } from "../repositories/logroRepository.js";
import { NotFoundError } from "../errors/AppError.js";
import { ProyectoService } from "../services/proyectoService.js"

export class LogroService {
    constructor({
        logroRepository = new LogroRepository(),
        proyectoService = new ProyectoService()
    } = {}) {
        this.logroRepository = logroRepository;
        this.proyectoService = proyectoService;
    }

    crear(idProyecto, datosLogro) {
        return this.proyectoService.obtenerPorId(idProyecto)
            .then(() => {
                const logro = new Logro(
                    idProyecto,
                    datosLogro.porcentajeConcrecion,
                    datosLogro.hitos,
                    datosLogro.enlaceSistema,
                    datosLogro.enlaceCodigoFuente,
                    datosLogro.fecha
                )
                return this.logroRepository.guardar(logro)
            })
    }

    obtenerPorProyecto(idProyecto) {
        return this.proyectoService.obtenerPorId(idProyecto)
            .then(() => this.logroRepository.obtenerPorProyecto(idProyecto))
    }

    obtenerPorId(idLogro) {
        return this.logroRepository.obtenerPorId(idLogro)
            .then(logro => {
                if(!logro || logro.eliminado){
                    throw new NotFoundError(`No existe el logro con id ${idLogro}`)
                }
                return logro
            })
    }

    actualizar(idProyecto, idLogro, datosLogro) {
        return this.proyectoService.obtenerPorId(idProyecto)
            .then(() => this.obtenerPorId(idLogro))
            .then(logro => {
                if(logro.id_proyecto.toString() !== idProyecto.toString()){
                    throw new NotFoundError(`No existe el logro con id ${idLogro} para el proyecto ${idProyecto}`)
                }
                return this.logroRepository.actualizar(idLogro, datosLogro)
            })
    }

    eliminar(idProyecto, idLogro) {
        return this.proyectoService.obtenerPorId(idProyecto)
            .then(() => this.obtenerPorId(idLogro))
            .then(logro => {
                if(logro.id_proyecto.toString() !== idProyecto.toString()){
                    throw new NotFoundError(`No existe el logro con id ${idLogro} para el proyecto ${idProyecto}`)
                }
                return this.logroRepository.eliminar(idLogro)
            })
    }
}
