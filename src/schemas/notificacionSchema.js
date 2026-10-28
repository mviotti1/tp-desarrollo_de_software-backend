import mongoose from 'mongoose';

const notificacionSchema = new mongoose.Schema({
    emisor: {
        id: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: 'emisor.tipo',
            required: function() { return this.emisor.tipo !== 'Sistema' }
        },
        tipo: { type: String, enum: ['Colectivo', 'Sistema'], required: true }
    },
    receptor: {
        id: { type: mongoose.Schema.Types.ObjectId, refPath: 'receptor.tipo', required: true },
        tipo: { type: String, enum: ['Colaboradora'], required: true }
    },
    mensaje: { type: String, required: true, trim: true },
    estado: { type: String, enum: ['pendiente', 'aceptada', 'rechazada'], default: 'pendiente' },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'notificaciones'
});

export const NotificacionModel = mongoose.model('Notificacion', notificacionSchema);
