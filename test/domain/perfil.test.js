import mongoose from "mongoose"
import { Perfil } from "../../src/domain/perfil.js"

describe("Perfil", () => {
    const requeridas = [new mongoose.Types.ObjectId()]
    const opcionales = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()]
    const tipoCompromiso = { tipo: "horas_mensuales", horas: 5 }

    test("guarda su descripción, habilidades, compromiso y modalidad", () => {
        const perfil = new Perfil("Tester", requeridas, opcionales, tipoCompromiso, "gratuita")

        expect(perfil.descripcion).toBe("Tester")
        expect(perfil.habilidadesRequeridas).toBe(requeridas)
        expect(perfil.habilidadesOpcionales).toBe(opcionales)
        expect(perfil.tipoCompromiso).toEqual({ tipo: "horas_mensuales", horas: 5 })
        expect(perfil.modalidadColaboracion).toBe("gratuita")
    })
})
