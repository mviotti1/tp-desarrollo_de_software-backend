import { verificar, esErrorDeToken } from "../config/jwt.js"
import { UnauthorizedError } from "../errors/AppError.js"

/*
401 es "no pude autenticarte": no vino token, no vino como Bearer, venció o la firma no
cierra. el 403 (autenticado pero sin permiso) lo decide autorizar().
el servidor no guarda nada de la sesion: todo lo que sabe del usuario sale del token
*/
export function autenticar(req, res, next) {
    const [esquema, token] = (req.headers.authorization || "").split(" ")

    if(esquema !== "Bearer" || !token){
        return next(new UnauthorizedError("Falta el token en el header Authorization"))
    }

    try {
        const payload = verificar(token)
        //de aca sacan el emisor los controllers, en vez de recibirlo en la URL o en el body
        req.usuario = {
            id: payload.sub,
            rol: payload.rol,
            usuario: payload.usuario,
            cuentaGit: payload.cuentaGit,
        }
        return next()
    } catch (error) {
        //un secreto mal configurado no es culpa del cliente: eso sale como 500
        if(!esErrorDeToken(error)){
            return next(error)
        }
        return next(new UnauthorizedError("Token inválido o expirado"))
    }
}
