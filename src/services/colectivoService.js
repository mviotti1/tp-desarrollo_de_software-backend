import { Colectivo } from "../domain/colectivo.js"
import { ColectivoRepository } from "../repositories/colectivoRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { BadRequestError } from "../errors/AppError.js";
import { ColaboracionService } from "../services/colaboracionService.js"

export class ColectivoService {
    constructor({
        colectivoRepository = new ColectivoRepository(),
        proyectoService = new ProyectoService(),
        colaboracionService = new ColaboracionService()
    } = {}) {
        this.colectivoRepository = colectivoRepository;
        this.proyectoService = proyectoService;
        this.colaboracionService = colaboracionService;
    }

    crear(datosColectivo) {
        return this.validarColectivo(datosColectivo)
            .then(() => {
                const colectivo = new Colectivo(
                    datosColectivo.nombre,
                    datosColectivo.descripcion,
                    datosColectivo.ubicacion,
                    datosColectivo.tipo,
                    this.colectivoRepository.generarId(),
                )
                return this.colectivoRepository.guardar(colectivo)
            })
    }

    validarColectivo(/*datosColectivo*/) {
        return Promise.resolve()
    }

    obtenerTodos(){
        return this.colectivoRepository.obtenerTodos()
    }

    obtenerPorId(idColectivo){
        return this.colectivoRepository.obtenerPorId(idColectivo)
            .then(colectivo => {
                if(!colectivo){
                    throw new BadRequestError(`No existe el colectivo con id ${idColectivo}`)
                }
                return colectivo
            })
    }

    crearProyecto(idColectivo, datosProyecto){
        return this.obtenerPorId(idColectivo)
            .then(colectivo => this.proyectoService.crear(datosProyecto, colectivo))
    }

    cambiarEstadoProyecto(idColectivo, idProyecto, nuevoEstado){
        return this.obtenerPorId(idColectivo)
            .then(colectivo => this.proyectoService.cambiarEstado(colectivo, idProyecto, nuevoEstado.finalizado))
    }

    obtenerColaboraciones(idColectivo, idProyecto){
        return this.obtenerPorId(idColectivo)
        .then(colectivo => { 
            return this.colaboracionService.obtenerPorProyecto(idColectivo) 
        })
    }
}
