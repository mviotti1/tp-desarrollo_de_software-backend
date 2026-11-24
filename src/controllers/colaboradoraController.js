import { ColaboradoraService } from "../services/colaboradoraService.js";
import { PostulacionService } from "../services/postulacionService.js";
import { ROL_COLECTIVO } from "../domain/usuario.js";
import { leerPaginacion } from "./paginacion.js";

export class ColaboradoraController {
    constructor({
        colaboradoraService = new ColaboradoraService(),
        postulacionService = new PostulacionService()
    } = {}) {
        this.colaboradoraService = colaboradoraService;
        this.postulacionService = postulacionService;
    }

    crear = (req, res, next) => {
    return this.colaboradoraService.crear(req.body)
        .then(colaboradoraCreada =>
            res.status(201).json({ status: "success", data: colaboradoraCreada })
        )
    }

    /*
    el listado trae a todas, pero los datos de contacto solo de algunas. la lista de cuentas
    habilitadas se arma aca y no en colaboradoraService porque ese no puede depender de
    postulacionService: postulacionService ya lo importa a el, y los dos constructores
    llamandose serian recursion infinita. es el mismo motivo por el que el desanotar se
    encadena en colaboracionController
    */
    obtenerTodos = (req,res,next) => {
        if(req.query.compatibles === "true"){
            return this.obtenerCompatibles(req, res, next)
        }
        return this.cuentasConContacto(req.usuario)
            .then(cuentas => this.colaboradoraService.obtenerTodos(req.query.id_perfil, cuentas))
            .then(colaboradoras =>
                res.status(200).json({ status: "success", data: colaboradoras })
            )
    }

    /*
    ?compatibles=true: las que encajan con los perfiles que el colectivo esta buscando. el
    colectivo sale del token (el router ya dejo pasar solo colectivos) y va paginado como el
    resto de los listados. ?id_perfil achica a uno de sus perfiles
    */
    obtenerCompatibles = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        return this.cuentasConContacto(req.usuario)
            .then(cuentas => this.colaboradoraService.obtenerCompatiblesDeColectivo(
                req.usuario.id, req.query.id_perfil || undefined, cuentas, page, limit, req.query.q
            ))
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    //el detalle sigue la misma regla de contacto que el listado, por eso arma las cuentas igual
    obtenerPorId = (req,res,next) => {
        return this.cuentasConContacto(req.usuario)
            .then(cuentas => this.colaboradoraService.obtenerPorId(req.params.id, cuentas))
            .then(colaboradora =>
                res.status(200).json({ status: "success", data: colaboradora })
            )
    }

    /*
    la dueña sale del token y nunca del body: el :id solo dice que recurso se edita, y el
    service es el que compara los dos y corta con 403 si no coinciden
    */
    modificar = (req,res,next) => {
        return this.colaboradoraService.modificar(req.usuario.id, req.params.id, req.body)
            .then(colaboradoraModificada =>
                res.status(200).json({ status: "success", data: colaboradoraModificada })
            )
    }

    //el colectivo ve el contacto de quienes acepto; la colaboradora, solo el suyo
    cuentasConContacto = usuario =>
        usuario.rol === ROL_COLECTIVO
            ? this.postulacionService.cuentasGitAceptadasDe(usuario.id)
            : Promise.resolve([usuario.cuentaGit])
}
