import { ForbiddenError } from "../errors/AppError.js"

/*
403: el token es valido pero el rol no alcanza para esta operacion. se encadena despues de
autenticar, que es quien deja req.usuario.
la autorizacion que depende del dato (ser el dueño del proyecto, por ejemplo) no se puede
decidir con el rol solo, asi que esa vive en los services
*/
export const autorizar = (...roles) => (req, res, next) =>
    roles.includes(req.usuario.rol)
        ? next()
        : next(new ForbiddenError(`La operación requiere el rol ${roles.join(" o ")}`))
