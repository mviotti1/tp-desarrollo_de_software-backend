import cron from 'node-cron'
import { UbicacionService } from '../services/ubicacionService.js'

const ubicacionService = new UbicacionService()

cron.schedule('0 */2 * * *', () => {
    console.log("Iniciando sincronización de provincias...")
    return ubicacionService.sincronizarProvincias()
        .catch(error => console.error('Falló la sincronización de provincias', error))
}, { timezone: 'America/Argentina/Buenos_Aires' })

cron.schedule('0 */2 * * *', () => {
    console.log("Iniciando sincronización de localidades...")
    return ubicacionService.sincronizarLocalidades()
        .catch(error => console.error('Falló la sincronización de localidades', error))
}, { timezone: 'America/Argentina/Buenos_Aires' })
