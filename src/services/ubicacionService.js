// src/services/ubicacionService.js
import { LRUCache } from 'lru-cache'

const cache = new LRUCache({
    max: 500,
    ttl: 1000 * 60 * 60 * 4,
})

export class UbicacionService {
    async sincronizarProvincias() {
        for (let i = 1; i <= 3; i++) {
            try {
                const provincias = await this.pedirProvincias()
                cache.set('provincias', provincias)
                return provincias
            } catch (error) {
                if (i === 3) throw error
                await new Promise(resolve => setTimeout(resolve, 2000))
            }
        }
    }

    async sincronizarLocalidades() {
        for (let i = 1; i <= 3; i++) {
            try {
                const localidades = await this.pedirLocalidades()
                cache.set('localidades', localidades)
                return localidades
            } catch (error) {
                if (i === 3) throw error
                await new Promise(resolve => setTimeout(resolve, 2000))
            }
        }
    }

    pedirProvincias() {
        return fetch('http://lafronda.duckdns.org:8000/provinces')
            .then(res => {
                if (!res.ok) throw new Error(`La API de ubicaciones respondió ${res.status}`)
                return res.json()
            })
    }

    pedirLocalidades() {
        return fetch('http://lafronda.duckdns.org:8000/locations')
            .then(res => {
                if (!res.ok) throw new Error(`La API de ubicaciones respondió ${res.status}`)
                return res.json()
            })
    }

    obtenerTodasProvincias() {
        const enCache = cache.get('provincias')
        if (enCache) {
            return Promise.resolve(enCache)
        }
        console.log("iniciando sincronización de provincias desde obtenerTodasProvincias")

        return this.sincronizarProvincias()
    }

    obtenerTodasLocalidades() {
        const enCache = cache.get('localidades')
        if (enCache) {
            return Promise.resolve(enCache)
        }
        console.log("iniciando sincronización de localidades desde obtenerTodasLocalidades")
        return this.sincronizarLocalidades()
    }
}

export const ubicacionServiceCompartido = new UbicacionService()
