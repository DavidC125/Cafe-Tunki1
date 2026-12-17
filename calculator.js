(function (globalScope) {
  'use strict';

  const GRAMOS_POR_TAZA = 12;
  const DIAS_MES = 30;
  const PESO_BOLSA_G = 250;

  const METODOS_MOLIENDA = {
    prensa: {
      etiqueta: 'Prensa francesa',
      molienda: 'Molienda gruesa',
      descripcion: 'Textura parecida a la sal gruesa, ideal para inmersión y cuerpo redondo.'
    },
    filtro: {
      etiqueta: 'Filtro / V60',
      molienda: 'Molienda media',
      descripcion: 'Textura similar a la sal de mesa para una taza limpia y aromática.'
    },
    espresso: {
      etiqueta: 'Espresso',
      molienda: 'Molienda fina',
      descripcion: 'Textura fina, similar al azúcar pulverizada, para extracción intensa.'
    }
  };

  function esEnteroPositivo(valor) {
    if (typeof valor === 'string') {
      const trimmed = valor.trim();
      if (!/^\d+$/.test(trimmed)) return false;
      const num = Number(trimmed);
      return Number.isSafeInteger(num) && num >= 1;
    }
    return typeof valor === 'number' && Number.isInteger(valor) && valor >= 1;
  }

  /**
   * Función pura para calcular consumo mensual de café y molienda recomendada.
   * @param {number|string} personas - Entero positivo.
   * @param {number|string} tazasPorDia - Entero positivo.
   * @param {'prensa'|'filtro'|'espresso'} metodo - Método de preparación.
   * @param {number} [gramosPorTaza=12] - Gramos usados por taza.
   */
  function calcularConsumoCafe(personas, tazasPorDia, metodo, gramosPorTaza = GRAMOS_POR_TAZA) {
    const errores = {};

    if (!esEnteroPositivo(personas)) {
      errores.personas = 'Ingresa un número entero positivo de personas (mínimo 1).';
    }
    if (!esEnteroPositivo(tazasPorDia)) {
      errores.tazasPorDia = 'Ingresa un número entero positivo de tazas al día (mínimo 1).';
    }
    if (!Object.prototype.hasOwnProperty.call(METODOS_MOLIENDA, metodo)) {
      errores.metodo = 'Selecciona un método válido: prensa, filtro o espresso.';
    }
    if (typeof gramosPorTaza !== 'number' || !Number.isFinite(gramosPorTaza) || gramosPorTaza <= 0) {
      errores.gramosPorTaza = 'La dosis por taza debe ser un número positivo.';
    }

    if (Object.keys(errores).length > 0) {
      return { ok: false, errores };
    }

    const nPersonas = Number(personas);
    const nTazas = Number(tazasPorDia);
    const gramosDiarios = nPersonas * nTazas * gramosPorTaza;
    const gramosMensuales = gramosDiarios * DIAS_MES;
    const bolsas250 = Math.ceil(gramosMensuales / PESO_BOLSA_G);
    const gramosComprados = bolsas250 * PESO_BOLSA_G;
    const margenG = gramosComprados - gramosMensuales;
    const porcentajeUso = Math.min(100, Math.round((gramosMensuales / gramosComprados) * 100));
    const recomendacion = METODOS_MOLIENDA[metodo];

    return {
      ok: true,
      personas: nPersonas,
      tazasPorDia: nTazas,
      gramosPorTaza,
      gramosDiarios,
      gramosMensuales,
      bolsas250,
      gramosComprados,
      margenG,
      porcentajeUso,
      metodo,
      etiquetaMetodo: recomendacion.etiqueta,
      molienda: recomendacion.molienda,
      descripcionMolienda: recomendacion.descripcion
    };
  }

  const api = {
    GRAMOS_POR_TAZA,
    DIAS_MES,
    PESO_BOLSA_G,
    METODOS_MOLIENDA,
    esEnteroPositivo,
    calcularConsumoCafe
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    globalScope.TunkiCalculator = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
