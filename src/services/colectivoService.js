import { isValidObjectId } from "mongoose"
import { Colectivo } from "../domain/colectivo.js"
import { ColectivoRepository } from "../repositories/colectivoRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { UbicacionService } from "../services/ubicacionService.js";
import { ForbiddenError, NotFoundError } from "../errors/AppError.js";
import { UsuarioService } from "../services/usuarioService.js";
import { ROL_COLECTIVO } from "../domain/usuario.js"

export class ColectivoService {
    constructor({
        colectivoRepository = new ColectivoRepository(),
        proyectoService = new ProyectoService(),
        ubicacionService = new UbicacionService(),
        usuarioService = new UsuarioService()
    } = {}) {
        this.colectivoRepository = colectivoRepository;
        this.proyectoService = proyectoService;
        this.ubicacionService = ubicacionService;
        this.usuarioService = usuarioService;
    }

    /*
    el registro es el alta del colectivo y la de sus credenciales. el nombre de usuario se
    valida primero, antes de escribir nada: asi el caso frecuente (nombre tomado) no deja un
    colectivo colgado
    */
    crear(datosColectivo) {
        return this.validarColectivo(datosColectivo)
            .then(() => this.usuarioService.validarDisponible(datosColectivo.usuario))
            .then(() => {
                const colectivo = new Colectivo(
                    datosColectivo.nombre,
                    datosColectivo.descripcion,
                    datosColectivo.ubicacion,
                    datosColectivo.tipo,
                )
                return this.colectivoRepository.guardar(colectivo)
            })
            .then(colectivo => this.registrarCredenciales(colectivo, datosColectivo))
            .then(colectivo => this.toDTO(colectivo))
    }

    /*
    el usuario se crea despues del colectivo porque necesita su _id. si eso falla (dos
    registros simultaneos chocando contra el indice unico), se da de baja el colectivo: un
    colectivo al que nadie puede entrar no le sirve a nadie.
    las credenciales las maneja su propio service, aca no se sabe nada de hashes
    */
    registrarCredenciales(colectivo, datosColectivo) {
        return this.usuarioService.crear({
            usuario: datosColectivo.usuario,
            password: datosColectivo.password,
            rol: ROL_COLECTIVO,
            id_duenio: colectivo._id,
        })
            .then(() => colectivo)
            .catch(error =>
                this.colectivoRepository.eliminar(colectivo._id)
                    .then(() => {
                        throw error
                    })
            )
    }

    validarColectivo(colectivo) {
        return this.ubicacionService.obtenerTodasLocalidades()
            .then(localidades => {
                if(!localidades.some(localidad => localidad.id === colectivo.ubicacion.idLocalidad)){
                    throw new NotFoundError(`No existe la localidad con id ${colectivo.ubicacion.idLocalidad}`)
                }
            })
    }

    //el repositorio devuelve los documentos de la pagina mas sus datos de paginacion,
    //y aca los documentos se traducen a DTO sin tocar el resto
    obtenerTodos(page, limit){
        return this.colectivoRepository.obtenerTodosPaginado(page, limit)
            .then(({ documentos, ...paginacion })=>({
                data: documentos.map(c=>this.toDTO(c)),
                ...paginacion
            }))
    }

    /*
    el detalle de un colectivo es igual para todos: no tiene datos privados (las credenciales
    viven en usuarios), asi que el DTO es el mismo del listado.
    un :id que no es un ObjectId valido es un 404 y no llega a mongo (seria un CastError, o
    sea un 500)
    */
    obtenerPorId(idColectivo){
        if(!isValidObjectId(idColectivo)){
            return Promise.reject(new NotFoundError(`No existe el colectivo con id ${idColectivo}`))
        }
        return this.buscarPorId(idColectivo)
            .then(colectivo => this.toDTO(colectivo))
    }

    /*
    los proyectos de un colectivo, finalizados incluidos, con sus perfiles completos. es
    publico como el listado de proyectos: leer no da permisos sobre nada, por eso el id puede
    venir en la URL (para crear o cerrar un proyecto el dueño sale del token).
    un colectivo que no existe es 404; uno sin proyectos devuelve la lista vacia.
    va paginado como el listado de colectivos: data mas page, limit, total y totalPages
    */
    obtenerProyectos(idColectivo, page, limit){
        return this.obtenerPorId(idColectivo)
            .then(() => this.proyectoService.obtenerPorColectivoPaginado(idColectivo, page, limit))
    }

    //para la busqueda por texto de otros listados (mensajes)
    idsPorNombre(regex){
        return this.colectivoRepository.idsPorNombre(regex)
    }

    buscarPorId(idColectivo){
        return this.colectivoRepository.obtenerPorId(idColectivo)
            .then(colectivo => {
                if(!colectivo || colectivo.eliminado){
                    throw new NotFoundError(`No existe el colectivo con id ${idColectivo}`)
                }
                return colectivo
            })
    }

    /*
    el :id de la URL dice que colectivo se edita y el token dice quien pide: si no coinciden,
    alguien esta tratando de editar un colectivo ajeno. 403 y no 404 para no contar si ese otro
    colectivo existe, y la comparacion va antes de ir a la base: asi un :id que no sea un
    ObjectId valido no llega a Mongo (seria un CastError, o sea un 500).
    devuelve el colectivo ya buscado para no pedirlo de nuevo, igual que proyectoService.validarDuenio
    */
    validarEsElDuenio(idDelToken, idColectivo){
        return String(idDelToken) === String(idColectivo)
            ? this.buscarPorId(idColectivo)
            : Promise.reject(new ForbiddenError(`El colectivo ${idDelToken} no puede modificar al colectivo ${idColectivo}`))
    }

    /*
    el PUT reemplaza los campos editables del colectivo. el nombre no esta entre ellos: las
    notificaciones ya emitidas lo guardan copiado adentro de su texto (ver Notificacion.deMensaje),
    asi que renombrar dejaria avisos viejos nombrando a un colectivo que ya se llama distinto.
    la ubicacion se valida igual que en el alta y se escribe como objeto completo: un $set
    campo por campo del subdocumento borraria la direccion sin avisar
    */
    modificar(idDelToken, idColectivo, datosColectivo){
        return this.validarEsElDuenio(idDelToken, idColectivo)
            .then(() => this.validarColectivo(datosColectivo))
            .then(() => this.colectivoRepository.actualizar(idColectivo, {
                descripcion: datosColectivo.descripcion,
                ubicacion: datosColectivo.ubicacion,
                tipo: datosColectivo.tipo,
            }))
            .then(colectivo => this.toDTO(colectivo))
    }

    crearProyecto(idColectivo, datosProyecto){
        return this.buscarPorId(idColectivo)
            .then(colectivo => this.proyectoService.crear(datosProyecto, colectivo._id))
            .then(proyecto => this.proyectoService.toDTO(proyecto))
    }

    cambiarEstadoProyecto(idColectivo, idProyecto, nuevoEstado){
        return this.buscarPorId(idColectivo)
            .then(colectivo => this.proyectoService.cambiarEstado(colectivo, idProyecto, nuevoEstado.finalizado))
            .then(proyecto => this.proyectoService.toDTO(proyecto))
    }

    //el array de notificaciones es del colectivo: la escritura pasa por su service
    agregarNotificacion(idColectivo, idNotificacion){
        return this.colectivoRepository.agregarNotificacion(idColectivo, idNotificacion)
    }

    toDTO(colectivo){
        return {
            _id: colectivo._id,
            nombre: colectivo.nombre,
            descripcion: colectivo.descripcion,
            ubicacion: colectivo.ubicacion ? {
                idLocalidad: colectivo.ubicacion.idLocalidad,
                direccion: colectivo.ubicacion.direccion,
            } : colectivo.ubicacion,
            tipo: colectivo.tipo,
        };
    }
}
