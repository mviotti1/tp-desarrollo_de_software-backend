import { Colaboracion } from "../domain/colaboracion.js"
import { ColaboracionRepository } from "../repositories/colaboracionRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ConflictError, UnprocessableEntityError } from "../errors/AppError.js"

export class ColaboracionService {
    constructor({
        colaboracionRepository = new ColaboracionRepository(),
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
                        const colaboracion = new Colaboracion(proyecto._id, colaboradora._id)
                        return this.colaboracionRepository.guardar(colaboracion)
                    })
            )
    }

    validarColaboracion(proyecto, colaboradora) {
        if (proyecto.finalizado){
            return Promise.reject(new ConflictError(`El proyecto ${proyecto._id} está finalizado`))
        }
        return this.proyectoService.obtenerPerfiles(proyecto._id)
            .then(perfiles => {
                //las habilidades que pide el proyecto son las requeridas por sus perfiles
                const habilidadesRequeridas = perfiles.flatMap(perfil => perfil.habilidadesRequeridas)
                if(!colaboradora.tieneAlgunaHabilidad(habilidadesRequeridas)){
                    throw new UnprocessableEntityError(
                        `La colaboradora ${colaboradora.cuentaGit} no cuenta con ninguna de las habilidades requeridas por el proyecto`
                    )
                }
                return this.colaboracionRepository.obtener(proyecto._id, colaboradora._id)
            })
            .then(colaboracionExistente => {
                if(colaboracionExistente){
                    throw new ConflictError(`La colaboradora ${colaboradora.cuentaGit} ya está anotada en el proyecto ${proyecto._id}`)
                }
            })
    }

    obtenerTodos(){
        return this.colaboracionRepository.obtenerTodos()
    }

    obtenerPorProyecto(proyectoId){
        return this.proyectoService.obtenerPorId(proyectoId)
            .then(proyecto => this.colaboracionRepository.obtenerPorProyecto(proyecto._id))
    }

    //la colaboradora se identifica por cuentaGit, pero la colaboracion guarda su _id
    obtenerPorColaboradora(cuentaGitColaboradora){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(colaboradora => this.colaboracionRepository.obtenerPorColaboradora(colaboradora._id))
    }
}
