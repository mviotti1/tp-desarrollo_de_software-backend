import mongoose from 'mongoose';
import { Colaboracion } from "../domain/colaboracion.js"

/*
populate() reemplaza el valor en el mismo campo. No crea uno nuevo:
    antes de populate:
        colaboracion.id_proyecto   // ObjectId("6add...")

    después de .populate('id_proyecto')
        colaboracion.id_proyecto   // { _id, titulo, descripcion, finalizado, ... }

La convención de Mongoose es nombrar el campo como la entidad: porque es una
referencia, y lo que contiene depende de si poblaste o no.
El nombre id_proyecto es exacto la mitad del tiempo y mentiroso la otra mitad.
*/

const colaboracionSchema = new mongoose.Schema({
    id_proyecto: { type: mongoose.Schema.Types.ObjectId, ref: 'Proyecto', required: true},
    id_colaboradora: { type: mongoose.Schema.Types.ObjectId, ref: 'Colaboradora', required: true},
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'colaboraciones'
});

colaboracionSchema.loadClass(Colaboracion);
/*
loadClass copia métodos, getters y estáticos del prototipo.
Como Perfil solo tiene constructor y class fieldas esta linea se ignora.
Tiene sentido si la clase tiene métodos
*/

export const ColaboracionModel = mongoose.model('Colaboracion', colaboracionSchema);