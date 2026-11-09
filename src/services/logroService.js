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
                    .then(logro => this.toDTO(logro))
            })
    }

    obtenerPorProyecto(idProyecto) {
        return this.proyectoService.obtenerPorId(idProyecto)
            .then(() => this.logroRepository.obtenerPorProyecto(idProyecto))
            .then(logros => logros.map(logro => this.toDTO(logro)))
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

    obtenerLogroDelProyecto(idProyecto, idLogro) {
        return this.proyectoService.obtenerPorId(idProyecto)
            .then(() => this.obtenerPorId(idLogro))
            .then(logro => {
                if(logro.id_proyecto.toString() !== idProyecto.toString()){
                    throw new NotFoundError(`No existe el logro con id ${idLogro} para el proyecto ${idProyecto}`)
                }
                return logro
            })
    }

    actualizar(idProyecto, idLogro, datosLogro) {
        return this.obtenerLogroDelProyecto(idProyecto, idLogro)
            .then(() => this.logroRepository.actualizar(idLogro, datosLogro))
            .then(logro => this.toDTO(logro))
    }

    eliminar(idProyecto, idLogro) {
        return this.obtenerLogroDelProyecto(idProyecto, idLogro)
            .then(() => this.logroRepository.eliminar(idLogro))
            .then(logro => this.toDTO(logro))
    }

    toDTO(logro) {
        return {
            _id: logro._id,
            id_proyecto: logro.id_proyecto,
            porcentajeConcrecion: logro.porcentajeConcrecion,
            hitos: logro.hitos,
            enlaceSistema: logro.enlaceSistema,
            enlaceCodigoFuente: logro.enlaceCodigoFuente,
            fecha: logro.fecha,
        }
    }
}
