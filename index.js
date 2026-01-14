/**
 * @file index.js
 * @description
 * Script principal para la prueba de concepto
 * Flujo general:
 * - Lee un archivo CSV con informacion judicial
 * - Aplica normalización de datos
 * - Clasifica y valida correos electronicos
 * - Prepara la información para validación web SCRAPING
 * - Genera un reporte final
 */
const fs = require('fs');
const csv = require('csv-parser');
const {
    normalizarNombre,
    normalizarCiudad,
    normalizarEntidad,
    normalizarCorreo,
    correoValido
} = require('./procesador');
const { obtenerCorreosOficiales } = require('./scraper');
const { analizarDataset } = require('./analisisEstadistico');

/**
 * Lee un archivo CSV y lo convierte en un arreglo de objetos
 * se trabaja con streams para no cargar todo el archivo en memoria
 * @param {string} rutaArchivo
 * @returns {promise<Array<Object>>}
 */
function leerArchivo(rutaArchivo) {
    const resultados = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(rutaArchivo)
            .pipe(csv({
                separator: ';',
                mapHeaders: ({ header }) =>
                    header
                        .replace('\uFEFF', '')
                        .trim()
                        .toLowerCase()
            }))
            .on('data', fila => resultados.push(fila))
            .on('end', () => resolve(resultados))
            .on('error', err => reject(err));
    });
};

/**
 * Exporta un arreglo de objetos a CSV
 */
function exportarCSV(datos, rutaSalida) {
    if (!datos.length) return;

    const headers = Object.keys(datos[0]).join(',');

    const filas = datos.map(obj =>
        Object.values(obj)
            .map(valor => `"${String(valor ?? '').replace(/"/g, '""')}"`)
            .join(',')
    );

    const contenidoCSV = [headers, ...filas].join('\n');
    fs.writeFileSync(rutaSalida, contenidoCSV, 'utf8');
};

/**
 * Exporta los resultados estadísticos a un CSV
 */
function exportarEstadisticasCSV(estadisticas, rutaSalida) {
    const filas = [];

    // Ciudades
    estadisticas.oficiosPorCiudad.forEach(item => {
        filas.push({
            tipo_analisis: 'CIUDADES',
            categoria: item.categoria,
            total: item.total
        });
    });

    // Entidades
    estadisticas.oficiosPorEntidad.forEach(item => {
        filas.push({
            tipo_analisis: 'ENTIDADES',
            categoria: item.categoria,
            total: item.total
        });
    });

    // Embargo vs Desembargo
    for (const [categoria, total] of Object.entries(estadisticas.embargoVsDesembargo)) {
        filas.push({
            tipo_analisis: 'EMBARGO_VS_DESEMBARGO',
            categoria,
            total
        });
    }

    // Coactivo vs Judicial
    for (const [categoria, total] of Object.entries(estadisticas.coactivoVsJudicial)) {
        filas.push({
            tipo_analisis: 'COACTIVO_VS_JUDICIAL',
            categoria,
            total
        });
    }

    // Banco con más embargos
    estadisticas.bancoMasEmbargos.forEach(item => {
        filas.push({
            tipo_analisis: 'BANCO_MAS_EMBARGOS',
            categoria: item.categoria,
            total: item.total
        });
    });
for (const [categoria, total] of Object.entries(estadisticas.demandadosPorMes)) {
    filas.push({
        tipo_analisis: 'DEMANDADOS_POR_MES',
        categoria,
        total
    });
}

// Demandados por día
for (const [categoria, total] of Object.entries(estadisticas.demandadosPorDia)) {
    filas.push({
        tipo_analisis: 'DEMANDADOS_POR_DIA',
        categoria,
        total
    });
}
    // Oficios por mes
    for (const [categoria, total] of Object.entries(estadisticas.oficiosPorMes)) {
        filas.push({
            tipo_analisis: 'OFICIOS_POR_MES',
            categoria,
            total
        });
    }

    // Oficios por día
    for (const [categoria, total] of Object.entries(estadisticas.oficiosPorDia)) {
        filas.push({
            tipo_analisis: 'OFICIOS_POR_DIA',
            categoria,
            total
        });
    }

    exportarCSV(filas, rutaSalida);
}

/**
 * Función principal que ejecuta el flujo de la prueba
 */
async function ejecutarPrueba() {
    console.log('Iniciado prueba - Atix Digital \n');

    try {
        // Cargar los datos
        const dataset = await leerArchivo('dataset.csv');
        // Muestra controlada para simular el dataset completo
        const muestra = dataset.slice(0, 257);
        
        console.log(`Registros analizados: ${muestra.length}`);
        console.log('Ejemplo de fila leída:', muestra[0], '\n');
        // Análisis estadistico
        console.log('Ejecutando análisis estadístico...');
        const estadisticas = analizarDataset(dataset);
        // Mostrar en consola
        console.log('\nCiudades con más oficios:');
        console.table(estadisticas.oficiosPorCiudad);

        console.log('\nEntidades que más emiten oficios:');
        console.table(estadisticas.oficiosPorEntidad);
        
        // Exportar CSV estadístico
        exportarEstadisticasCSV(estadisticas, 'reporte_estadistico.csv');
        console.log('Archivo generado: reporte_estadistico.csv');

        // Scraping de dominios oficiales
        console.log('Consultando directorio oficial de la Rama Judicial...');
        const { dominios } = await obtenerCorreosOficiales();
        console.log(`Dominios detectados: ${[...dominios].join(', ')}\n`);

        const reporteFinal = [];
        // Procesamiento
        for (const fila of muestra) {
            // Normalización de campos principales
            const id = fila.id || 'NO ESPECIFICADO';
            const ciudad = normalizarCiudad(fila.ciudad);
            const entidad = normalizarEntidad(fila.entidad_remitente);
            const correo = normalizarCorreo(fila.correo);
            const documento = fila.identificacion || 'NO ESPECIFICADO';
            const demandado = normalizarNombre(fila.nombres);
            const estadoDemandado = fila.estado_demandado || 'NO ESPECIFICADO';

            let estadoCorreo = 'INVALIDO';

            if (correoValido(correo)) {
                const dominio = correo.split('@')[1];
                if (dominios.has(dominio)) {
                    estadoCorreo = 'FORMATO VALIDO + DOMINIO OFICIAL';
                } else {
                    estadoCorreo = 'FORMATO VALIDO + DOMINIO NO OFICIAL';
                }
            }

            reporteFinal.push({
                id,
                ciudad,
                entidad,
                correo,
                documento,
                demandado,
                estado_correo: estadoCorreo,
                estado_demandado: estadoDemandado
            });
        }

        // Exportar CSV
        exportarCSV(reporteFinal, 'reporte_validacion.csv');

        console.log('Proceso finalizado correctamente');
        console.log('Archivo generado: reporte_validacion.csv');

    } catch (error) {
        console.error('Error durante la ejecución:', error.message);
    }
}

ejecutarPrueba();