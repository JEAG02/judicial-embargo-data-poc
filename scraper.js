/**
 * @file scraper
 * @description
 * Modulo encargado de extraer información pública desde el directorio oficial de 
 * la rama judicial
 */

const puppeteer = require('puppeteer');

/**
 * Obtiene una lista de correos oficiales desde el sitio web
 * @returns {Promise<Set<string>>}
 */
async function obtenerCorreosOficiales() {
    const correos = new Set();
    const dominios = new Set();
    const browser = await puppeteer.launch({ headless: true});
    const page = await browser.newPage();
    try {
        await page.goto('https://www.ramajudicial.gov.co/directorio-cuentas-de-correo-electronico',
            {waitUntil: 'networkidle2'}
        );
        const resultados = await page.evaluate(() => {
            const texto = document.body.innerText;
            const regexCorreo = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(gov\.co)/g;
            return texto.match(regexCorreo) || [];
        });
        resultados.forEach(correo => {
            const correoLower = correo.toLowerCase();
            correos.add(correoLower);
            const dominio = correo.split('@')[1];
            dominios.add(dominio);
        });
    } catch (error) {
        console.error('Error en scraping: ', error.message);
    }finally{
        await browser.close();
    }
    return {correos, dominios };
}

module.exports = { obtenerCorreosOficiales };