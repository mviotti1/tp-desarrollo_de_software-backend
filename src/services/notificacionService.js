import { Notificacion } from "../domain/notificacion.js"
import { NotificacionRepository } from "../repositories/notificacionRepository.js";
import { ColectivoService } from "../services/colectivoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ProyectoService } from "../services/proyectoService.js";
import { ConflictError, NotFoundError, UnprocessableEntityError } from "../errors/AppError.js"

export class NotificacionService {
    constructor({
        notificacionRepository = new NotificacionRepository(),
        colectivoService = new ColectivoService(),
        colaboradoraService = new ColaboradoraService(),
        proyectoService = new ProyectoService()
    } = {}) {
        this.notificacionRepository = notificacionRepository;
        this.colectivoService = colectivoService;
        this.colaboradoraService = colaboradoraService;
        this.proyectoService = proyectoService;
    }

    crear(datosNotificacion) {
        return Promise.all([
            this.colectivoService.obtenerPorId(datosNotificacion.emisor.id),
            this.colaboradoraService.obtenerPorId(datosNotificacion.receptor.id)
        ])
            .then(([colectivo, colaboradora]) =>
                this.validarNotificacion(colectivo, colaboradora)
                    .then(() => {
                        const notificacion = new Notificacion(
                            datosNotificacion.emisor,
                            datosNotificacion.receptor,
                            datosNotificacion.mensaje
                        )
                        return this.notificacionRepository.guardar(notificacion)
                            .then(notificacion => this.toDTO(notificacion))
                    })
            )
    }

    //la colaboradora tiene que aceptar notificaciones y cumplir al menos un perfil de al menos un proyecto del colectivo
    validarNotificacion(colectivo, colaboradora) {
        if (colaboradora.aceptaNotificaciones === false) {
            return Promise.reject(new UnprocessableEntityError(
                `La colaboradora ${colaboradora.cuentaGit} no acepta recibir notificaciones`
            ))
        }
        return this.proyectoService.obtenerPorColectivo(colectivo._id)
            .then(proyectos => {
                const perfiles = proyectos.flatMap(proyecto => proyecto.perfilesRequeridos)
                if(!perfiles.some(perfil => colaboradora.tieneTodasLasHabilidades(perfil.habilidadesRequeridas))){
                    throw new UnprocessableEntityError(
                        `La colaboradora ${colaboradora.cuentaGit} no cumple ningún perfil de los proyectos del colectivo ${colectivo.nombre}`
                    )
                }
            })
    }

    obtenerPorId(idNotificacion){
        return this.notificacionRepository.obtenerPorId(idNotificacion)
            .then(notificacion => {
                if(!notificacion || notificacion.eliminado){
                    throw new NotFoundError(`No existe la notificación con id ${idNotificacion}`)
                }
                return notificacion
            })
    }

    cambiarEstado(idNotificacion, nuevoEstado){
        return this.obtenerPorId(idNotificacion)
            .then(notificacion => {
                if(notificacion.estado !== 'pendiente'){
                    throw new ConflictError(`La notificación ${idNotificacion} ya fue leída`)
                }
                return this.notificacionRepository.actualizarEstado(idNotificacion, nuevoEstado.estado)
            })
            .then(notificacion => this.toDTO(notificacion))
    }

    //la colaboradora se identifica por cuentaGit, pero la notificacion guarda su _id
    obtenerPorColaboradora(cuentaGitColaboradora){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(colaboradora => this.notificacionRepository.obtenerPorReceptor(colaboradora._id))
            .then(notificaciones => notificaciones.map(notificacion => this.toDTO(notificacion)))
    }

    toDTO(notificacion){
        return {
            _id: notificacion._id,
            emisor: notificacion.emisor ? {
                id: notificacion.emisor.id,
                tipo: notificacion.emisor.tipo,
            } : notificacion.emisor,
            receptor: notificacion.receptor ? {
                id: notificacion.receptor.id,
                tipo: notificacion.receptor.tipo,
            } : notificacion.receptor,
            mensaje: notificacion.mensaje,
            estado: notificacion.estado,
        }
    }
}
