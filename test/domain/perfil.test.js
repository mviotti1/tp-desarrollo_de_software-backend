import mongoose from "mongoose"
import { Perfil, motivoCierre } from "../../src/domain/perfil.js"

describe("Perfil", () => {
    const requeridas = [new mongoose.Types.ObjectId()]
    const opcionales = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()]
    const tipoCompromiso = { tipo: "horas_mensuales", horas: 5 }
    const fechaFin = new Date("2026-12-31")

    test("guarda su descripción, habilidades, compromiso, modalidad y postulaciones", () => {
        const perfil = new Perfil("Tester", requeridas, opcionales, tipoCompromiso, "gratuita", "cerradas", fechaFin, 3)

        expect(perfil.descripcion).toBe("Tester")
        expect(perfil.habilidadesRequeridas).toBe(requeridas)
        expect(perfil.habilidadesOpcionales).toBe(opcionales)
        expect(perfil.tipoCompromiso).toEqual({ tipo: "horas_mensuales", horas: 5 })
        expect(perfil.modalidadColaboracion).toBe("gratuita")
        expect(perfil.estadoPostulaciones).toBe("cerradas")
        expect(perfil.fechaFinPostulaciones).toBe(fechaFin)
        expect(perfil.cantidadColaboradoras).toBe(3)
    })

    test("las postulaciones quedan abiertas por defecto", () => {
        const perfil = new Perfil("Tester", requeridas, opcionales, tipoCompromiso, "gratuita", undefined, undefined, 1)

        expect(perfil.estadoPostulaciones).toBe("abiertas")
    })
})

//la misma regla la usan la postulacion y la busqueda de colaboradoras compatibles
describe("motivoCierre", () => {
    const ahora = new Date(2026, 10, 23, 15, 0)

    test("una búsqueda abierta sin fecha no tiene motivo de cierre", () => {
        expect(motivoCierre({ estadoPostulaciones: "abiertas" }, ahora)).toBeNull()
    })

    test("una búsqueda cerrada por el colectivo es 'cerradas'", () => {
        expect(motivoCierre({ estadoPostulaciones: "cerradas" }, ahora)).toBe("cerradas")
    })

    test("pasada la fecha de cierre es 'vencida'", () => {
        expect(motivoCierre({ estadoPostulaciones: "abiertas", fechaFinPostulaciones: new Date(2026, 10, 22) }, ahora))
            .toBe("vencida")
    })

    //la fecha final incluye todo ese dia
    test("el mismo día de cierre todavía está abierta", () => {
        expect(motivoCierre({ estadoPostulaciones: "abiertas", fechaFinPostulaciones: new Date(2026, 10, 23) }, ahora))
            .toBeNull()
    })
})
