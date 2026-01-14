/**
 * @file analisisEstadistico.js
 * @description
 * Módulo de análisis estadístico 
 */

const { normalizarFecha } = require('./procesador');

/**
 * Cuenta ocurrencias de un campo del dataset
 */
function contarPorCampo(dataset, campo) {
    const contador = {};

    for (const fila of dataset) {
        const valor = fila[campo] && fila[campo] !== 'NULL'
            ? fila[campo]
            : 'NO ESPECIFICADO';

        contador[valor] = (contador[valor] || 0) + 1;
    }

    return contador;
}

/**
 * Convierte un contador en ranking ordenado
 */
function ordenarTop(contador, limite = 10) {
    return Object.entries(contador)
        .map(([categoria, total]) => ({ categoria, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, limite);
}

/**
 * Obtiene el mes YYYY-MM a partir de fecha ISO
 */
function obtenerMes(fechaISO) {
    return fechaISO ? fechaISO.substring(0, 7) : null;
}

/**
 * Ejecuta el análisis estadístico
 */
function analizarDataset(dataset) {

    // Ciudades con más oficios
    const oficiosPorCiudad = ordenarTop(
        contarPorCampo(dataset, 'ciudad'),
        10
    );

    // Entidades que más emiten oficios
    const oficiosPorEntidad = ordenarTop(
        contarPorCampo(dataset, 'entidad_remitente'),
        10
    );

    // Embargo vs Desembargo
    const embargoVsDesembargo = contarPorCampo(dataset, 'tipo_documento');

    // Coactivo vs Judicial
    const coactivoVsJudicial = contarPorCampo(dataset, 'tipo_embargo');

    // Banco con más embargos
    const bancoMasEmbargos = ordenarTop(
        contarPorCampo(dataset, 'entidad_bancaria'),
        10
    );

    // y Análisis temporal
    const demandadosPorDia = {};
    const demandadosPorMes = {};
    const oficiosPorDia = {};
    const oficiosPorMes = {};

    for (const fila of dataset) {

        const fechaOficio = normalizarFecha(fila.fecha_oficio);
        const fechaBanco = normalizarFecha(fila.fecha_banco);

        if (fechaOficio) {
            demandadosPorDia[fechaOficio] =
                (demandadosPorDia[fechaOficio] || 0) + 1;

            const mes = obtenerMes(fechaOficio);
            demandadosPorMes[mes] =
                (demandadosPorMes[mes] || 0) + 1;
        }

        if (fechaBanco) {
            oficiosPorDia[fechaBanco] =
                (oficiosPorDia[fechaBanco] || 0) + 1;

            const mes = obtenerMes(fechaBanco);
            oficiosPorMes[mes] =
                (oficiosPorMes[mes] || 0) + 1;
        }
    }

    return {
        oficiosPorCiudad,
        oficiosPorEntidad,
        embargoVsDesembargo,
        coactivoVsJudicial,
        bancoMasEmbargos,
        demandadosPorDia,
        demandadosPorMes,
        oficiosPorDia,
        oficiosPorMes
    };
}

module.exports = { analizarDataset };
