import { Mensaje } from "../domain/mensaje.js"
import { Notificacion } from "../domain/notificacion.js"
import { MensajeRepository } from "../repositories/mensajeRepository.js";
import { ColectivoService } from "../services/colectivoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { NotificacionService } from "../services/notificacionService.js";
import { UnprocessableEntityError } from "../errors/AppError.js"

/*
el mensaje es el endpoint y la notificacion es su consecuencia: crear un mensaje le genera
el aviso a la colaboradora, con el nombre del colectivo como nombre del emisor
*/
export class MensajeService {
    constructor({
        mensajeRepository = new MensajeRepository(),
        colectivoService = new ColectivoService(),
        colaboradoraService = new ColaboradoraService(),
        notificacionService = new NotificacionService()
    } = {}) {
        this.mensajeRepository = mensajeRepository;
        this.colectivoService = colectivoService;
        this.colaboradoraService = colaboradoraService;
        this.notificacionService = notificacionService;
    }

    //si el colectivo o la colaboradora no existen, obtenerPorId y obtenerPorCuentaGit ya
    //rechazan con NotFoundError y el error sube hasta el errorHandler
    crear(datosMensaje) {
        return Promise.all([
            this.colectivoService.obtenerPorId(datosMensaje.colectivoId),
            this.colaboradoraService.obtenerPorCuentaGit(datosMensaje.cuentaGit)
        ])
            .then(([colectivo, colaboradora]) => {
                this.validarMensaje(colaboradora)

                const mensaje = new Mensaje(colectivo._id, colaboradora._id, datosMensaje.contenido)
                return this.mensajeRepository.guardar(mensaje)
                    .then(guardado =>
                        this.notificacionService.crearParaColaboradora(
                            colaboradora._id,
                            Notificacion.deMensaje(colectivo.nombre)
                        )
                            .then(() => this.toDTO(guardado))
                    )
            })
    }

    /*
    la unica regla es que haya aceptado ser contactada. el mensaje no esta atado a un
    perfil, asi que no hay habilidades requeridas contra las que validar
    */
    validarMensaje(colaboradora) {
        if(colaboradora.aceptaNotificaciones === false){
            throw new UnprocessableEntityError(
                `La colaboradora ${colaboradora.cuentaGit} no acepta recibir notificaciones`
            )
        }
    }

    obtenerTodos(page, limit){
        return this.mensajeRepository.obtenerTodosPaginado(page, limit)
            .then(({ documentos, ...paginacion })=>({
                data: documentos.map(mensaje=>this.toDTO(mensaje)),
                ...paginacion
            }))
    }

    toDTO(mensaje){
        return {
            _id: mensaje._id,
            id_colectivo: mensaje.id_colectivo,
            id_colaboradora: mensaje.id_colaboradora,
            contenido: mensaje.contenido,
        }
    }
}
