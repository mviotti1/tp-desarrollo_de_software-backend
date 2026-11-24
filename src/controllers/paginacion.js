/*
lee la paginacion del query string. vive en la capa de controllers porque los valores por
defecto y el tope son decision HTTP: el service recibe numeros ya acotados y no sabe que
existe req
*/
export function leerPaginacion(query) {
    //Number() || 1 cubre undefined, "", "abc" (NaN) y 0: todos caen en la primera pagina
    const page = Math.max(Number(query.page) || 1, 1)
    //el minimo en 1 evita que un limit negativo llegue a Mongo, donde no es un error sino
    //"trae esa cantidad y cerra el cursor"
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50) //10 por defecto, tope maximo: 50
    return { page, limit }
}
