import { Proyecto } from "../domain/proyecto.js"
import { HabilidadService } from "../services/habilidadService.js"
import { proyectoRepositoryCompartido } from "../repositories/proyectoRepository.js";
import { BadRequestError } from "../errors/AppError.js";

export class ProyectoService {
    constructor({
        proyectoRepository = proyectoRepositoryCompartido,//Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
        habilidadService = new HabilidadService()
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.habilidadService = habilidadService;
    }

    crear(datosProyecto, colectivo) {
        return this.validarProyecto(datosProyecto)
            .then(() => {
                const proyecto = new Proyecto(
                    datosProyecto.titulo,
                    datosProyecto.descripcion,
                    datosProyecto.tipoCompromiso,
                    datosProyecto.habilidades,
                    datosProyecto.modalidadColaboracion,
                    this.proyectoRepository.generarId(),
                    colectivo.nombre,
                    false
                )
                return this.proyectoRepository.guardar(proyecto)
            })
    }

    validarProyecto(datosProyecto) {
        //existeHabilidad espera un codigo suelto, asi que se valida cada uno del array
        return Promise.all(
            datosProyecto.habilidades.map(codigo =>
                this.habilidadService.existeHabilidad(codigo)
                    .then(existe => {
                        if(!existe){
                            throw new BadRequestError(`No existe la habilidad con código ${codigo}`)
                        }
                    })
            )
        )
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
}
