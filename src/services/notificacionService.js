import { NotificacionRepository } from "../repositories/notificacionRepository.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ColectivoService } from "../services/colectivoService.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js"

/*
las notificaciones no se crean por HTTP: son consecuencia de un mensaje, de un proyecto
nuevo o de una colaboradora nueva, asi que a crearPara* las llaman otros services.
el dueño (colaboradora o colectivo) es el que guarda las referencias, asi que para listar,
marcar como leida o referenciar una notificacion siempre se pasa por SU service: cada
service es el unico que le habla a su repositorio
*/
export class NotificacionService {
    constructor({
        notificacionRepository = new NotificacionRepository(),
        colaboradoraService = new ColaboradoraService(),
        colectivoService = new ColectivoService()
    } = {}) {
        this.notificacionRepository = notificacionRepository;
        this.colaboradoraService = colaboradoraService;
        this.colectivoService = colectivoService;
    }

    crearParaColaboradora(idColaboradora, notificacion){
        return this.guardarYReferenciar(notificacion, idNotificacion =>
            this.colaboradoraService.agregarNotificacion(idColaboradora, idNotificacion))
    }

    crearParaColectivo(idColectivo, notificacion){
        return this.guardarYReferenciar(notificacion, idNotificacion =>
            this.colectivoService.agregarNotificacion(idColectivo, idNotificacion))
    }

    //primero el documento y despues la referencia: si fallara la referencia queda una
    //notificacion que nadie lista, en vez de un array apuntando a algo que no existe
    guardarYReferenciar(notificacion, referenciar){
        return this.notificacionRepository.guardar(notificacion)
            .then(guardada =>
                referenciar(guardada._id)
                    .then(() => this.toDTO(guardada))
            )
    }

    //obtenerPorCuentaGit y obtenerPorId ya rechazan con NotFoundError si no existen
    obtenerPorColaboradora(cuentaGit, page, limit){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGit)
            .then(colaboradora => this.obtenerDelDuenio(colaboradora, page, limit))
    }

    obtenerPorColectivo(idColectivo, page, limit){
        return this.colectivoService.obtenerPorId(idColectivo)
            .then(colectivo => this.obtenerDelDuenio(colectivo, page, limit))
    }

    obtenerDelDuenio(duenio, page, limit){
        return this.notificacionRepository.obtenerPorIdsPaginado(duenio.notificaciones, page, limit)
            .then(({ documentos, ...paginacion })=>({
                data: documentos.map(notificacion=>this.toDTO(notificacion)),
                ...paginacion
            }))
    }

    marcarLeidaDeColaboradora(cuentaGit, idNotificacion){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGit)
            .then(colaboradora => this.marcarLeida(colaboradora, idNotificacion))
    }

    marcarLeidaDeColectivo(idColectivo, idNotificacion){
        return this.colectivoService.obtenerPorId(idColectivo)
            .then(colectivo => this.marcarLeida(colectivo, idNotificacion))
    }

    //si la notificacion no esta en el array del dueño, para el no existe
    marcarLeida(duenio, idNotificacion){
        if(!duenio.notificaciones.some(id => id.equals(idNotificacion))){
            return Promise.reject(new NotFoundError(`No existe la notificación con id ${idNotificacion} para ese destinatario`))
        }
        return this.obtenerPorId(idNotificacion)
            .then(notificacion => {
                if(notificacion.leido){
                    throw new ConflictError(`La notificación ${idNotificacion} ya fue leída`)
                }
                return this.notificacionRepository.marcarLeida(idNotificacion)
            })
            .then(notificacion => this.toDTO(notificacion))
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

    toDTO(notificacion){
        return {
            _id: notificacion._id,
            contenido: notificacion.contenido,
            leido: notificacion.leido,
        }
    }
}
