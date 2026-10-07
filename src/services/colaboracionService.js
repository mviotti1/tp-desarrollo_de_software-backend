import { Colaboracion } from "../domain/colaboracion.js"
import { colaboracionRepositoryCompartido } from "../repositories/colaboracionRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ConflictError, UnprocessableEntityError } from "../errors/AppError.js"

export class ColaboracionService {
    constructor({
        colaboracionRepository = colaboracionRepositoryCompartido,//igual que proyecto: una unica instancia hasta que entre mongoose
        proyectoService = new ProyectoService(),
        colaboradoraService = new ColaboradoraService()
    } = {}) {
        this.colaboracionRepository = colaboracionRepository;
        this.proyectoService = proyectoService;
        this.colaboradoraService = colaboradoraService;
    }

    //si el proyecto o la colaboradora no existen, obtenerPorId y obtenerPorCuentaGit
    //ya rechazan con NotFoundError y el error sube hasta el errorHandler
    crear(datosColaboracion) {
        return Promise.all([
            this.proyectoService.obtenerPorId(datosColaboracion.proyectoId),
            this.colaboradoraService.obtenerPorCuentaGit(datosColaboracion.cuentaGit)
        ])
            .then(([proyecto, colaboradora]) =>
                this.validarColaboracion(proyecto, colaboradora)
                    .then(() => {
                        const colaboracion = new Colaboracion(proyecto, colaboradora)
                        return this.colaboracionRepository.guardar(colaboracion)
                    })
            )
    }

    validarColaboracion(proyecto, colaboradora) {
        if(!colaboradora.tieneAlgunaHabilidad(proyecto.habilidades)){
            return Promise.reject(new UnprocessableEntityError(
                `La colaboradora ${colaboradora.cuentaGit} no cuenta con ninguna de las habilidades requeridas por el proyecto`
            ))
        }
        return this.proyectoService.estaFinalizado(proyecto.id)
            .then(finalizado => {
                if (finalizado){
                    throw new ConflictError(`El proyecto ${proyecto.id} está finalizado`)
                }
                return this.colaboracionRepository.obtener(proyecto.id, colaboradora.cuentaGit)
            })
            .then(colaboracionExistente => {
                if(colaboracionExistente){
                    throw new ConflictError(`La colaboradora ${colaboradora.cuentaGit} ya está anotada en el proyecto ${proyecto.id}`)
                }
            })
    }

    obtenerTodos(){
        return this.colaboracionRepository.obtenerTodos()
    }

    obtenerPorProyecto(proyectoId){
        return this.proyectoService.obtenerPorId(proyectoId)
            .then(() => this.colaboracionRepository.obtenerPorProyecto(proyectoId))
    }

    obtenerPorColaboradora(cuentaGitColaboradora){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(() => this.colaboracionRepository.obtenerPorColaboradora(cuentaGitColaboradora))
    }

    obtenerColaboracionesP
}
