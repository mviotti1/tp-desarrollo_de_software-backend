import mongoose from "mongoose"
import { Perfil } from "../../src/domain/perfil.js"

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
