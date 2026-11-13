import { Colectivo } from "../domain/colectivo.js"
import { ColectivoRepository } from "../repositories/colectivoRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { UbicacionService } from "../services/ubicacionService.js";
import { NotFoundError } from "../errors/AppError.js";
import { ColaboracionService } from "../services/colaboracionService.js"

export class ColectivoService {
    constructor({
        colectivoRepository = new ColectivoRepository(),
        proyectoService = new ProyectoService(),
        colaboracionService = new ColaboracionService(),
        ubicacionService = new UbicacionService()
    } = {}) {
        this.colectivoRepository = colectivoRepository;
        this.proyectoService = proyectoService;
        this.colaboracionService = colaboracionService;
        this.ubicacionService = ubicacionService;
    }

    crear(datosColectivo) {
        return this.validarColectivo(datosColectivo)
            .then(() => {
                const colectivo = new Colectivo(
                    datosColectivo.nombre,
                    datosColectivo.descripcion,
                    datosColectivo.ubicacion,
                    datosColectivo.tipo,
                )
                return this.colectivoRepository.guardar(colectivo)
                    .then((c)=>{
                        return this.toDTO(c)
                    })
            })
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

    obtenerPorId(idColectivo){
        return this.colectivoRepository.obtenerPorId(idColectivo)
            .then(colectivo => {
                if(!colectivo || colectivo.eliminado){
                    throw new NotFoundError(`No existe el colectivo con id ${idColectivo}`)
                }
                return colectivo
            })
    }

    crearProyecto(idColectivo, datosProyecto){
        return this.obtenerPorId(idColectivo)
            .then(colectivo => this.proyectoService.crear(datosProyecto, colectivo._id))
            .then(proyecto => this.proyectoService.toDTO(proyecto))
    }

    cambiarEstadoProyecto(idColectivo, idProyecto, nuevoEstado){
        return this.obtenerPorId(idColectivo)
            .then(colectivo => this.proyectoService.cambiarEstado(colectivo, idProyecto, nuevoEstado.finalizado))
            .then(proyecto => this.proyectoService.toDTO(proyecto))
    }

    //el array de notificaciones es del colectivo, asi que la escritura pasa por aca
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
