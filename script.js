(() => {
  'use strict';

  const fmt = new Intl.NumberFormat('es-PE');

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------------- 1. CALCULADORA EN index.html ---------------- */
  function initCalculator() {
    const form = document.getElementById('coffee-calculator');
    if (!form || !window.TunkiCalculator) return;

    const peopleInput = document.getElementById('people');
    const cupsInput = document.getElementById('cups');
    const peopleErr = document.getElementById('people-error');
    const cupsErr = document.getElementById('cups-error');
    const resultBox = document.getElementById('calc-result-content');
    const errorBanner = document.getElementById('calc-error-banner');
    const bagsEl = document.getElementById('bags');
    const monthlyEl = document.getElementById('monthly-grams');
    const dailyEl = document.getElementById('daily-grams');
    const marginEl = document.getElementById('margin-note');
    const progressBar = document.getElementById('progress-fill');
    const progressWrapper = document.getElementById('progress-fill-wrapper');
    const grindNameEl = document.getElementById('grind-name');
    const grindDescEl = document.getElementById('grind-description');
    const methodInputs = [...form.querySelectorAll('input[name="method"]')];

    function selectedMethod() {
      return methodInputs.find((i) => i.checked)?.value || 'filtro';
    }

    function readRawValue(input) {
      if (input.validity && input.validity.badInput) return 'invalido';
      return input.value;
    }

    function render() {
      const res = window.TunkiCalculator.calcularConsumoCafe(
        readRawValue(peopleInput),
        readRawValue(cupsInput),
        selectedMethod()
      );

      peopleErr.textContent = '';
      cupsErr.textContent = '';
      peopleInput.classList.remove('is-invalid');
      cupsInput.classList.remove('is-invalid');
      peopleInput.setAttribute('aria-invalid', 'false');
      cupsInput.setAttribute('aria-invalid', 'false');

      if (!res.ok) {
        if (res.errores.personas) {
          peopleInput.classList.add('is-invalid');
          peopleInput.setAttribute('aria-invalid', 'true');
          peopleErr.textContent = res.errores.personas;
        }
        if (res.errores.tazasPorDia) {
          cupsInput.classList.add('is-invalid');
          cupsInput.setAttribute('aria-invalid', 'true');
          cupsErr.textContent = res.errores.tazasPorDia;
        }
        errorBanner.classList.remove('d-none');
        errorBanner.textContent = 'Corrige los campos marcados con enteros positivos (1 o más).';
        resultBox.classList.add('opacity-50');
        return;
      }

      errorBanner.classList.add('d-none');
      errorBanner.textContent = '';
      resultBox.classList.remove('opacity-50');

      bagsEl.textContent = fmt.format(res.bolsas250);
      monthlyEl.textContent = `${fmt.format(res.gramosMensuales)} g`;
      dailyEl.textContent = `${fmt.format(res.gramosDiarios)} g`;
      grindNameEl.textContent = res.molienda;
      grindDescEl.textContent = res.descripcionMolienda;
      progressBar.style.width = `${res.porcentajeUso}%`;
      if (progressWrapper) {
        progressWrapper.setAttribute('aria-valuenow', String(res.porcentajeUso));
      }
      marginEl.textContent = res.margenG === 0
        ? 'Tu consumo coincide exactamente con bolsas completas.'
        : `Equivale a ${fmt.format(res.gramosComprados)} g comprados (${fmt.format(res.margenG)} g de margen).`;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      render();
    });
    peopleInput.addEventListener('input', render);
    cupsInput.addEventListener('input', render);
    methodInputs.forEach((input) => input.addEventListener('change', render));

    form.querySelectorAll('[data-step-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.stepTarget);
        const delta = Number(btn.dataset.delta);
        const current = Number.parseInt(target.value, 10);
        const base = Number.isFinite(current) && current >= 1 ? current : 1;
        target.value = String(Math.max(1, base + delta));
        render();
      });
    });

    render();
  }

  /* ---------------- 2. CATÁLOGO DINÁMICO EN catalogo.html ---------------- */
  async function initCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    const categorySelect = document.getElementById('filter-category');
    const grindSelect = document.getElementById('filter-grind');
    const resetBtn = document.getElementById('filter-reset');
    const countEl = document.getElementById('catalog-count');
    const errorBox = document.getElementById('catalog-error');

    let productos = [];

    try {
      const response = await fetch('productos.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      productos = await response.json();
    } catch {
      errorBox.classList.remove('d-none');
      errorBox.textContent = 'No se pudo cargar productos.json. Abre el proyecto usando Live Server en VS Code.';
      countEl.textContent = '0 productos disponibles';
      return;
    }

    // Leer filtro inicial por URL (?categoria=...)
    const urlCat = new URLSearchParams(window.location.search).get('categoria');
    if (urlCat && [...categorySelect.options].some((o) => o.value === urlCat)) {
      categorySelect.value = urlCat;
    }

    function createCard(item) {
      const col = document.createElement('div');
      col.className = 'col-12 col-sm-6 col-lg-4';

      const moliendasHtml = item.moliendas
        .map((m) => `<span class="grind-chip">${escapeHtml(m)}</span>`)
        .join(' ');

      const kgRefHtml = item.precioKgRef
        ? `<div class="small text-muted-tunki">Ref. por kg: S/ ${fmt.format(item.precioKgRef)}</div>`
        : `<div class="small text-muted-tunki">${escapeHtml(item.unidad)}</div>`;

      col.innerHTML = `
        <article class="product-card">
          <img class="product-card-img" src="${escapeHtml(item.imagen)}" alt="${escapeHtml(item.alt)}" loading="lazy">
          <div class="p-3 d-flex flex-column flex-grow-1">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge badge-origin">${escapeHtml(item.categoria)}</span>
            </div>
            <h2 class="h5 mb-1">${escapeHtml(item.nombre)}</h2>
            <p class="small text-muted-tunki mb-2">${escapeHtml(item.origen)} · ${escapeHtml(item.notas)}</p>
            <p class="small mb-3">${escapeHtml(item.descripcion)}</p>
            <div class="d-flex flex-wrap gap-1 mb-3">${moliendasHtml}</div>
            <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-end gap-2">
              <div>
                <div class="price-tag">S/ ${fmt.format(item.precio)}</div>
                ${kgRefHtml}
              </div>
              <a class="btn btn-sm btn-tunki-outline" href="contacto.html?producto=${encodeURIComponent(item.nombre)}">Consultar</a>
            </div>
          </div>
        </article>`;
      return col;
    }

    function renderCatalog() {
      const cat = categorySelect.value;
      const grind = grindSelect.value;

      const filtered = productos.filter((p) => {
        const matchCat = cat === 'todas' || p.categoria === cat;
        const matchGrind = grind === 'todas' || p.moliendas.includes(grind);
        return matchCat && matchGrind;
      });

      grid.innerHTML = '';
      countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'producto encontrado' : 'productos encontrados'}`;

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="col-12">
            <div class="soft-panel p-4 text-center">
              <p class="mb-2 fw-semibold">No hay productos con esa combinación de filtros.</p>
              <p class="small text-muted-tunki mb-0">Prueba seleccionar "Todas" en categoría o molienda.</p>
            </div>
          </div>`;
        return;
      }

      filtered.forEach((item) => grid.appendChild(createCard(item)));
    }

    categorySelect.addEventListener('change', renderCatalog);
    grindSelect.addEventListener('change', renderCatalog);
    resetBtn.addEventListener('click', () => {
      categorySelect.value = 'todas';
      grindSelect.value = 'todas';
      renderCatalog();
    });

    renderCatalog();
  }

  /* ---------------- 3. GALERÍA CON LIGHTBOX EN galeria.html ---------------- */
  function initGallery() {
    const tiles = [...document.querySelectorAll('.gallery-tile')];
    const modalEl = document.getElementById('galleryModal');
    if (tiles.length === 0 || !modalEl || !window.bootstrap) return;

    const modal = new window.bootstrap.Modal(modalEl);
    const modalImg = document.getElementById('lightbox-img');
    const modalTitle = document.getElementById('galleryModalLabel');
    const modalCaption = document.getElementById('lightbox-caption');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    let currentIndex = 0;

    function show(index) {
      currentIndex = (index + tiles.length) % tiles.length;
      const tile = tiles[currentIndex];
      modalImg.src = tile.dataset.src;
      modalImg.alt = tile.dataset.alt;
      modalTitle.textContent = `${currentIndex + 1} / ${tiles.length} · ${tile.dataset.title}`;
      modalCaption.textContent = tile.dataset.caption;
    }

    tiles.forEach((tile, index) => {
      tile.addEventListener('click', () => {
        show(index);
        modal.show(tile);
      });
    });

    prevBtn.addEventListener('click', () => show(currentIndex - 1));
    nextBtn.addEventListener('click', () => show(currentIndex + 1));

    modalEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(currentIndex - 1);
      if (e.key === 'ArrowRight') show(currentIndex + 1);
    });
  }

  /* ---------------- 4. FORMULARIO DE CONTACTO EN contacto.html ---------------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nombre = document.getElementById('nombre');
    const correo = document.getElementById('correo');
    const celular = document.getElementById('celular');
    const tipoCliente = document.getElementById('tipo-cliente');
    const producto = document.getElementById('producto');
    const kilosGroup = document.getElementById('kilos-group');
    const kilos = document.getElementById('kilos');
    const mensaje = document.getElementById('mensaje');
    const feedback = document.getElementById('contact-feedback');
    const waLink = document.getElementById('contact-wa-dynamic');

    // Preseleccionar producto si viene de catalogo.html
    const urlProd = new URLSearchParams(window.location.search).get('producto');
    if (urlProd && [...producto.options].some((o) => o.value === urlProd)) {
      producto.value = urlProd;
    }

    function toggleKilos() {
      const esCafeteria = tipoCliente.value === 'cafeteria';
      kilosGroup.classList.toggle('d-none', !esCafeteria);
      kilos.required = esCafeteria;
      if (!esCafeteria) {
        kilos.value = '';
        kilos.classList.remove('is-invalid', 'is-valid');
        kilos.setAttribute('aria-invalid', 'false');
      }
    }

    function setInvalid(el, isInvalid) {
      el.classList.toggle('is-invalid', isInvalid);
      el.classList.toggle('is-valid', !isInvalid && el.value.trim() !== '');
      el.setAttribute('aria-invalid', String(isInvalid));
    }

    function validateField(el) {
      if (el === nombre) return nombre.value.trim().length >= 3;
      if (el === correo) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.value.trim());
      if (el === celular) return /^9\d{8}$/.test(celular.value.trim());
      if (el === tipoCliente) return ['hogar', 'cafeteria', 'oficina'].includes(tipoCliente.value);
      if (el === producto) return producto.value.trim() !== '';
      if (el === kilos) {
        if (tipoCliente.value !== 'cafeteria') return true;
        const raw = kilos.value.trim();
        const k = Number(raw);
        return /^\d+$/.test(raw) && Number.isInteger(k) && k >= 1 && k <= 200;
      }
      if (el === mensaje) return mensaje.value.trim().length >= 10;
      return true;
    }

    tipoCliente.addEventListener('change', toggleKilos);
    toggleKilos();

    [nombre, correo, celular, tipoCliente, producto, kilos, mensaje].forEach((el) => {
      el.addEventListener('input', () => {
        if (el.classList.contains('is-invalid') || el.classList.contains('is-valid')) {
          setInvalid(el, !validateField(el));
        }
      });
      el.addEventListener('change', () => {
        if (el.classList.contains('is-invalid') || el.classList.contains('is-valid')) {
          setInvalid(el, !validateField(el));
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fieldsToCheck = [nombre, correo, celular, tipoCliente, producto, mensaje];
      if (tipoCliente.value === 'cafeteria') fieldsToCheck.splice(5, 0, kilos);

      let firstInvalid = null;
      fieldsToCheck.forEach((el) => {
        const ok = validateField(el);
        setInvalid(el, !ok);
        if (!ok && !firstInvalid) firstInvalid = el;
      });

      if (firstInvalid) {
        feedback.className = 'alert alert-danger mt-4';
        feedback.textContent = 'Revisa los campos señalados antes de enviar tu consulta.';
        feedback.classList.remove('d-none');
        waLink.classList.add('d-none');
        firstInvalid.focus();
        return;
      }

      const extraKilos = tipoCliente.value === 'cafeteria' ? ` (${kilos.value.trim()} kg/mes)` : '';
      const textoWa = encodeURIComponent(
        `Hola Café Tunki, soy ${nombre.value.trim()} (${tipoCliente.value}${extraKilos}). ` +
        `Me interesa: ${producto.value}. ${mensaje.value.trim()}`
      );
      waLink.href = `https://wa.me/51999000111?text=${textoWa}`;

      feedback.className = 'alert alert-success mt-4';
      feedback.textContent = `¡Gracias, ${nombre.value.trim()}! Validamos tu solicitud para "${producto.value}". También puedes enviarla directo por WhatsApp usando el botón de abajo.`;
      feedback.classList.remove('d-none');
      waLink.classList.remove('d-none');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCalculator();
    initCatalog();
    initGallery();
    initContactForm();
  });
})();
