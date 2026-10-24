import { Proyecto } from "../domain/proyecto.js"
import { proyectoRepositoryCompartido } from "../repositories/proyectoRepository.js";
import { BadRequestError } from "../errors/AppError.js";
import { PerfilService } from "../services/perfilService.js"

export class ProyectoService {
    constructor({
        proyectoRepository = proyectoRepositoryCompartido,//Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
        perfilService = new PerfilService()
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.perfilService = perfilService;
    }

    crear(datosProyecto, id_colectivo) {
        return this.validarProyecto(datosProyecto)
            .then(() => {
                const proyecto = new Proyecto(
                    this.proyectoRepository.generarId(),
                    datosProyecto.titulo,
                    datosProyecto.descripcion,
                    id_colectivo,
                    false,
                    datosProyecto.perfilesRequeridos
                )
                return this.proyectoRepository.guardar(proyecto)
            })
    }

    validarProyecto(datosProyecto) {
        /*
        los perfiles se crean despues, contra un proyecto que ya existe (POST /proyectos/:id_proyecto/perfiles),
        asi que cuando se crea el proyecto todavia no hay perfiles que validar.
        por eso perfilesRequeridos queda por ahora como texto libre
        */
        return Promise.resolve(datosProyecto)
    }

    obtenerTodos(){
        return this.proyectoRepository.obtenerTodos()
    }

    obtenerPorId(proyectoId){
        return this.proyectoRepository.obtenerPorId(proyectoId)
            .then(proyecto => {
                if(!proyecto){
                    throw new BadRequestError(`No existe el proyecto con id ${proyectoId}`)
                }
                return proyecto
            })
    }
    cambiarEstado(colectivo, idProyecto, nuevoEstado){
        return this.obtenerPorId(idProyecto)
            .then(proyecto => this.efectuarCambioEstado(colectivo, proyecto, nuevoEstado))
    }
    efectuarCambioEstado(colectivo, proyecto, nuevoEstado){
         if (proyecto.colectivo == colectivo.nombre) {
            if (proyecto.finalizado == false) {
                proyecto.finalizado = nuevoEstado;
                return this.proyectoRepository.actualizarProyecto(proyecto.id, proyecto)
                    .then(proyectoNuevo => {
                        if(!proyectoNuevo){
                            throw new BadRequestError(`No se encontró el proyecto con id ${proyecto.id}`)
                        }
                        return proyectoNuevo;
                    })
            }
            throw new BadRequestError(`${proyecto.titulo} está finalizado. No se puede modificar`);
        }
        else {
            throw new BadRequestError(`${proyecto.titulo} no pertenece al colectivo ${colectivo.nombre}`);
        }
    }
    estaFinalizado(idProyecto){
        return this.obtenerPorId(idProyecto)
            .then(proyecto => proyecto.finalizado)
    }
    eliminarPerfil(idProyecto, idPerfil){
        return this.proyectoRepository.obtenerPorId(idProyecto)
        .then((proyecto)=>{
            const perfil = proyecto.perfiles.find(
                (p)=>p.id===idPerfil && !p.eliminado
            );
            if(!perfil){
                throw new BadRequestError(`no existe el perfil con el id ${idPerfil}`)
            }
            perfil.eliminado = true
            return perfil;
        }
        )
    }
}
