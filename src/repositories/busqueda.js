/*
la busqueda por texto (?q=) de los listados: no distingue mayusculas ni tildes, igual que
buscaba antes el frontend. el texto se pasa a minusculas sin tildes y cada vocal (y la n) se
cambia por una clase con sus variantes, asi "mama" encuentra "Mamá" y "mamá" encuentra "Mama".
todo lo demas se escapa: el usuario escribe texto, no una expresion regular.
devuelve null si no hay nada que buscar
*/
const VARIANTES = {
    a: "aáàäâAÁÀÄÂ",
    e: "eéèëêEÉÈËÊ",
    i: "iíìïîIÍÌÏÎ",
    o: "oóòöôOÓÒÖÔ",
    u: "uúùüûUÚÙÜÛ",
    n: "nñNÑ",
}

const escapar = caracter => caracter.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export function regexDeBusqueda(texto){
    const base = String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
    if(!base){
        return null
    }
    const patron = [...base]
        .map(caracter => VARIANTES[caracter] ? `[${VARIANTES[caracter]}]` : escapar(caracter))
        .join("")
    return new RegExp(patron, "i")
}
