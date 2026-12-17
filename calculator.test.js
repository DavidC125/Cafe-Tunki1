'use strict';

const assert = require('node:assert/strict');
const { calcularConsumoCafe, esEnteroPositivo } = require('./calculator.js');

// Validaciones de enteros positivos
assert.equal(esEnteroPositivo(1), true);
assert.equal(esEnteroPositivo('4'), true);
assert.equal(esEnteroPositivo(0), false);
assert.equal(esEnteroPositivo(-2), false);
assert.equal(esEnteroPositivo('2.5'), false);
assert.equal(esEnteroPositivo('abc'), false);
assert.equal(esEnteroPositivo(''), false);

// Cálculo estándar: 2 personas × 2 tazas × 12 g × 30 días = 1,440 g → 6 bolsas de 250 g
const resHogar = calcularConsumoCafe(2, 2, 'filtro');
assert.equal(resHogar.ok, true);
assert.equal(resHogar.gramosDiarios, 48);
assert.equal(resHogar.gramosMensuales, 1440);
assert.equal(resHogar.bolsas250, 6);
assert.equal(resHogar.gramosComprados, 1500);
assert.equal(resHogar.margenG, 60);
assert.equal(resHogar.porcentajeUso, 96);
assert.equal(resHogar.molienda, 'Molienda media');

// Caso exacto sin margen: 1 persona × 5 tazas × 12 g × 30 días = 1,800 g no es múltiplo de 250;
// 5 personas × 5 tazas × 12 g × 30 días = 9,000 g → 36 bolsas exactas (0 g de margen)
const resExacto = calcularConsumoCafe(5, 5, 'prensa');
assert.equal(resExacto.ok, true);
assert.equal(resExacto.gramosMensuales, 9000);
assert.equal(resExacto.bolsas250, 36);
assert.equal(resExacto.margenG, 0);
assert.equal(resExacto.porcentajeUso, 100);
assert.equal(resExacto.molienda, 'Molienda gruesa');

// Moliendas por método
assert.equal(calcularConsumoCafe(1, 1, 'prensa').molienda, 'Molienda gruesa');
assert.equal(calcularConsumoCafe(1, 1, 'filtro').molienda, 'Molienda media');
assert.equal(calcularConsumoCafe(1, 1, 'espresso').molienda, 'Molienda fina');

// Entradas inválidas
const err = calcularConsumoCafe(0, 1.5, 'moka');
assert.equal(err.ok, false);
assert.ok(err.errores.personas);
assert.ok(err.errores.tazasPorDia);
assert.ok(err.errores.metodo);

// Dosis inválida
const errDosis = calcularConsumoCafe(1, 1, 'filtro', -5);
assert.equal(errDosis.ok, false);
assert.ok(errDosis.errores.gramosPorTaza);

console.log('✓ Todas las pruebas de la calculadora Café Tunki pasaron.');
