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
    //el perfil es obligatorio porque el unico alta posible es aceptar una postulacion,
    //y una postulacion siempre es para un perfil
    id_perfil: { type: mongoose.Schema.Types.ObjectId, ref: 'Perfil', required: true},
    id_colaboradora: { type: mongoose.Schema.Types.ObjectId, ref: 'Colaboradora', required: true},
    anonima: { type: Boolean, default: false },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'colaboraciones'
});

colaboracionSchema.loadClass(Colaboracion);
/*
loadClass copia métodos, getters y estáticos del prototipo.
*/

export const ColaboracionModel = mongoose.model('Colaboracion', colaboracionSchema);