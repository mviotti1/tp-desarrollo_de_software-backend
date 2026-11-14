import { UsuarioService } from "../services/usuarioService.js";
import { ColectivoService } from "../services/colectivoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { UnauthorizedError } from "../errors/AppError.js"
import { firmar } from "../config/jwt.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"

/*
el mismo mensaje para los tres fallos posibles (usuario inexistente, contraseña incorrecta y
dueño dado de baja): si los distinguieramos, cualquiera podria averiguar que usuarios
existen probando nombres
*/
const CREDENCIALES_INVALIDAS = "Usuario o contraseña inválidos"

export class AuthService {
    constructor({
        usuarioService = new UsuarioService(),
        colectivoService = new ColectivoService(),
        colaboradoraService = new ColaboradoraService()
    } = {}) {
        this.usuarioService = usuarioService;
        this.colectivoService = colectivoService;
        this.colaboradoraService = colaboradoraService;
    }

    login(datosLogin) {
        return this.usuarioService.obtenerPorUsuarioConPassword(datosLogin.usuario)
            .then(usuario => {
                if(!usuario){
                    throw new UnauthorizedError(CREDENCIALES_INVALIDAS)
                }
                return this.usuarioService.contrasenaCoincide(datosLogin.password, usuario.password)
                    .then(coincide => {
                        if(!coincide){
                            throw new UnauthorizedError(CREDENCIALES_INVALIDAS)
                        }
                        return this.obtenerDuenio(usuario)
                    })
                    .then(duenio => ({
                        token: firmar(this.payloadDe(usuario, duenio)),
                        rol: usuario.rol,
                        _id: duenio._id,
                    }))
            })
    }

    /*
    el dueño se busca por SU service, no por un repositorio ajeno. sirve para dos cosas: que
    no entre un usuario cuyo colectivo o colaboradora fue dado de baja, y conseguir la
    cuentaGit que viaja en el token
    */
    obtenerDuenio(usuario){
        const duenio = usuario.rol === ROL_COLECTIVO
            ? this.colectivoService.obtenerPorId(usuario.id_duenio)
            : this.colaboradoraService.obtenerPorId(usuario.id_duenio)

        //obtenerPorId tira 404, pero desde el login un dueño que no esta es un 401
        return duenio.catch(() => {
            throw new UnauthorizedError(CREDENCIALES_INVALIDAS)
        })
    }

    /*
    los claims propios que habilita el material de la catedra, para no ir a la base en cada
    request: el rol para autorizar, y la cuentaGit porque los services ya identifican a la
    colaboradora por ahi (postulaciones, colaboraciones, notificaciones). sub es el id del
    dueño y no el del usuario: es con lo que trabaja el resto de la aplicacion
    */
    payloadDe(usuario, duenio){
        const payload = {
            sub: String(duenio._id),
            rol: usuario.rol,
            usuario: usuario.usuario,
        }
        if(usuario.rol !== ROL_COLECTIVO){
            payload.cuentaGit = duenio.cuentaGit
        }
        return payload
    }
}
