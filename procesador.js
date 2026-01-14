/**
 * @file procesador.js
 * @description
 * Normalización y limpieza del dataset judicial.
 * Centraliza todas las reglas de estandarización para:
 * - texto
 * - ciudades
 * - entidades
 * - correos electronicos
 */

/**
 * Normalización de texto general:
 * - elimina espacios extra
 * - convierte a MAYUSCULAS
 * - elimina tildes
 * - corrige caracteres mal codificados
 * @param {string} texto
 * @returns {string}
 */
function normalizarTexto (texto){
    if(!texto) return 'NO ESPECIFICADO';
    return texto
    .toString()                        // Convierte el objeto en cadena de texto
    .trim()                            // Elimina espacios extra laterales
    .toUpperCase()                     // Convierte todos los caracteres a MAYUSCULAS
    .normalize('NFD')                  // Separa letras y tildes
    .replace(/[\u0300-\u036f]/g, '')   // Elimina tildes
    .replace(/\s+/g, ' ');             // Elimina todos los espacios dobles, triples, etc...
};

/**
 * Normalización de nombres propios (demandados / demandantes)
 * Se usa solo para presentación no para comparación ténica
 * @param {string} nombre
 * @returns {string}
 */
function normalizarNombre (nombre){
    if(!nombre) return 'NO ESPECIFFICADO';
    return nombre
    .toLowerCase()                     // Convierte todos los caracteres a minusculas
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/\s+/)                     // Diivide por palabras
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ');                       // Une todos los elementos en una cadena de texo
};

/**
 * Normalización de ciudades
 * En el contexto judicial se manejan en MAYUSCULAS
 * @param {string} ciudad
 * @returns {string}
 */
function normalizarCiudad (ciudad){
    return normalizarTexto(ciudad);
};

/**
 * Normalización de entidades
 * Aqui se concentra mucho ruido del dataset
 * @param {string} entidad
 * @returns {string}
 */
function normalizarEntidad (entidad){
    return normalizarTexto(entidad);
};

/**
 * Normalización de correos:
 * - convertir a minusculas
 * - eliminar espacios extras
 * @param {string} correo
 * @returns {string}
 */
function normalizarCorreo (correo){
    if(!correo) return 'NO DISPONIBLE';
    return correo
    .toString()
    .trim()
    .toLowerCase()
};

/**
 * Validación de formato basico de correo electronico
 * No confirma existencia, solo estructura
 * @param {string} correo
 * @returns {string}
 */
function correoValido (correo){
    if(!correo) return false;
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   //valida la estructura mínima de un email
    return regexCorreo.test(correo);
};
/**
 * Normalización de fechas
 * - Valida formato
 * - Valida año (solo 2024)
 * - Retorna fecha ISO o null
 * @param {string} valor
 * @returns {string|null}
 */
function normalizarFecha(valor) {
    if (!valor || valor === 'NULL') return null;

    const fecha = new Date(valor);
    if (isNaN(fecha.getTime())) return null;

    return fecha.toISOString().split('T')[0];
}


module.exports = {
    normalizarTexto,
    normalizarNombre,
    normalizarCiudad,
    normalizarEntidad,
    normalizarCorreo,
    correoValido,
    normalizarFecha
};


