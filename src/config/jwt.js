import jwt from "jsonwebtoken"

/*
HS256 firma y verifica con la misma clave secreta. Va declarado y se le pasa explicito a
verify: si no, un token que diga alg "none" o alg "RS256" lo decidiria el atacante y no
nosotros (es el ataque de Algorithm Confusion)
*/
const ALGORITMO = "HS256"

/*
el secreto se lee dentro de las funciones y no al importar el modulo: asi un test que no
firma nada no necesita la variable, y si falta avisa recien cuando hacia falta, en vez de
caer en un default inseguro como el del ejemplo de la catedra
*/
function secreto() {
    if (!process.env.JWT_SECRET) {
        throw new Error("Falta la variable de entorno JWT_SECRET")
    }
    return process.env.JWT_SECRET
}

export function firmar(payload) {
    return jwt.sign(payload, secreto(), {
        algorithm: ALGORITMO,
        expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    })
}

export function verificar(token) {
    return jwt.verify(token, secreto(), { algorithms: [ALGORITMO] })
}

/*
distingue "el cliente mando un token malo" de cualquier otra falla (por ejemplo el secreto
sin configurar): lo primero es un 401, lo segundo un 500. TokenExpiredError hereda de
JsonWebTokenError, asi que un token vencido tambien entra por aca
*/
export function esErrorDeToken(error) {
    return error instanceof jwt.JsonWebTokenError
}
