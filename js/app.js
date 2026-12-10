/**
 * ============================================================================
 * LÓGICA DE INTERACCIÓN — LATAM CONECTA (PROTOTIPO HCI / UX)
 * ============================================================================
 * Principios aplicados en este módulo:
 * 1. Navegación enfocada sin recargas (cambio inmediato entre perfiles).
 * 2. Revelación progresiva en acordeones y paneles de detalle tarifario.
 * 3. Prevención de errores humanos (bloqueo de doble clic + código único).
 * 4. Simulaciones de IA transparentes con tiempos de respuesta y control humano.
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSegment1();
  initSegment2();
  initSegment3();
  initResearchModal();
});

/* ----------------------------------------------------------------------------
   1. NAVEGACIÓN ENTRE LOS 3 SEGMENTOS DE USUARIO
   ---------------------------------------------------------------------------- */
function initNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  const screens = document.querySelectorAll('.screen');

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = `screen-${btn.dataset.screen}`;

      navButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      screens.forEach((screen) => {
        screen.classList.toggle('active', screen.id === targetId);
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ----------------------------------------------------------------------------
   2. PANTALLA 1: FRECUENTES, TURISTAS Y ESTUDIANTES
   ---------------------------------------------------------------------------- */
function initSegment1() {
  // Acordeón de beneficios (Revelación progresiva)
  const triggers = document.querySelectorAll('.acc-trigger');
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.parentElement;
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(!isOpen));
      trigger.querySelector('.acc-icon').textContent = isOpen ? '+' : '−';
    });
  });

  // Chips de preferencias para guiar la consulta IA
  const prefChips = document.querySelectorAll('.pref-chip');
  const promptInput = document.getElementById('aiPromptInput');

  const presetPrompts = {
    'Primer viaje internacional': 'Viajo por primera vez a Madrid con mis millas, ¿qué documentos y pasos necesito?',
    'Aprovechar mis millas': 'Tengo 34,500 millas Gold, ¿cómo las aprovecho mejor sin pagar cargos extra?',
    'Escapada cultural y gastronómica': 'Recomiéndame un itinerario de 4 días en Cusco usando mis beneficios Gold.',
    'Equipaje y aduanas': '¿Qué maletas incluye mi categoría Gold y qué artículos debo declarar en aduana?'
  };

  prefChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      prefChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const key = chip.dataset.pref;
      if (presetPrompts[key]) {
        promptInput.value = presetPrompts[key];
      }
    });
  });

  // Simulación interactiva de IA Personalizada con estado de carga
  const aiForm = document.getElementById('aiPlannerForm');
  const loadingBox = document.getElementById('aiLoadingSeg1');
  const resultBox = document.getElementById('aiResultSeg1');
  const resultContent = document.getElementById('aiResultContent');
  const btnRunAi = document.getElementById('btnRunAi');

  aiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = promptInput.value.trim();
    if (!query) return;

    btnRunAi.disabled = true;
    loadingBox.classList.remove('hidden');
    resultBox.style.opacity = '0.5';

    setTimeout(() => {
      loadingBox.classList.add('hidden');
      resultBox.style.opacity = '1';
      btnRunAi.disabled = false;

      resultContent.innerHTML = buildAiRecommendation(query);
    }, 850);
  });

  // Botón de edición humana (Human-in-the-loop: usuario conserva el control)
  document.getElementById('btnEditAiPlan').addEventListener('click', () => {
    promptInput.focus();
    promptInput.select();
  });

  // Detalle de privacidad de datos
  document.getElementById('btnPrivacyInfo').addEventListener('click', () => {
    alert(
      'Protección de Datos LATAM Conecta:\n\n' +
      '• Tus datos bancarios están tokenizados (norma PCI-DSS).\n' +
      '• Tus documentos de identidad solo se almacenan si tú activas el guardado rápido y puedes borrarlos en 1 clic.'
    );
  });
}

function buildAiRecommendation(query) {
  const q = query.toLowerCase();
  if (q.includes('cusco') || q.includes('cultura')) {
    return `
      <h3>Plan Sugerido: Escapada a Cusco (4 días) con 13,000 Millas</h3>
      <ul class="clean-list">
        <li><strong>Canje óptimo:</strong> Ida y vuelta por 13,000 millas (te quedan 21,500 millas disponibles).</li>
        <li><strong>Beneficio activo:</strong> Embarque preferente Grupo 2 y 1 maleta en bodega incluida sin costo.</li>
        <li><strong>Tip de altura:</strong> Reserva el primer día para aclimatación en el centro histórico antes de subir a Machu Picchu.</li>
      </ul>
    `;
  }
  if (q.includes('equipaje') || q.includes('aduana')) {
    return `
      <h3>Guía Oficial de Equipaje y Aduanas para tu Perfil</h3>
      <ul class="clean-list">
        <li><strong>Incluido gratis:</strong> 1 bolso personal + 1 maleta de cabina (10 kg) + 1 maleta en bodega (23 kg) por nivel Gold.</li>
        <li><strong>Líquidos en cabina:</strong> Envases individuales de máximo 100 ml dentro de bolsa transparente de 1 litro.</li>
        <li><strong>Control humano:</strong> Puedes modificar el equipaje asignado antes de confirmar tu check-in.</li>
      </ul>
    `;
  }
  return `
    <h3>Guía Personalizada para: "${escapeHtml(query)}"</h3>
    <ul class="clean-list">
      <li><strong>Documentos verificados:</strong> Pasaporte vigente con mínimo 6 meses, boleto de retorno y comprobante de alojamiento.</li>
      <li><strong>Ahorro con tus millas:</strong> Puedes cubrir hasta el 90% del valor del tramo usando tus 34,500 millas LATAM Pass.</li>
      <li><strong>Recordatorio automático:</strong> Te avisaremos 24 horas antes para completar tu check-in en 2 pasos.</li>
    </ul>
  `;
}

/* ----------------------------------------------------------------------------
   3. PANTALLA 2: PROFESIONALES Y FAMILIAS (TRANSPARENCIA Y ANTI-ERROR)
   ---------------------------------------------------------------------------- */
function initSegment2() {
  // Desplegable "Más información de tarifa"
  const btnMore = document.getElementById('btnMoreFlightInfo');
  const infoPanel = document.getElementById('moreInfoPanel');

  btnMore.addEventListener('click', () => {
    const isHidden = infoPanel.classList.toggle('hidden');
    btnMore.textContent = isHidden ? 'ℹ️ Más información de tarifa' : '🔼 Ocultar detalle de tarifa';
  });

  // Alternativas por retraso
  document.getElementById('btnDelayOptions').addEventListener('click', () => {
    alert(
      'Opciones disponibles sin costo por demora en vuelo LA 2418:\n\n' +
      '1. Mantener vuelo actual (nueva salida 15:20 hrs, Puerta B14).\n' +
      '2. Reprogramar al vuelo LA 2422 de las 17:10 hrs sin penalidad.\n' +
      '3. Solicitar vale de alimentación digital en aeropuerto.'
    );
  });

  // Calculadora transparente en tiempo real
  const baseTotal = 505; // $420 tarifa + $85 tasas
  const checkboxes = document.querySelectorAll('.addon-check');
  const dynamicContainer = document.getElementById('dynamicAddonsSummary');
  const totalEl = document.getElementById('totalAmountSeg2');
  const confirmBtn = document.getElementById('btnConfirmSeg2');
  const confirmFeedback = document.getElementById('confirmFeedbackSeg2');

  function recalculateTotal() {
    let extra = 0;
    let linesHtml = '';

    checkboxes.forEach((cb) => {
      if (cb.checked) {
        const price = Number(cb.dataset.price);
        extra += price;
        linesHtml += `
          <div class="sum-row">
            <span>${cb.dataset.name}</span>
            <span>+$${price.toFixed(2)} USD</span>
          </div>
        `;
      }
    });

    dynamicContainer.innerHTML = linesHtml;
    totalEl.textContent = `$${(baseTotal + extra).toFixed(2)} USD`;

    // Si el usuario modifica algo después de confirmar, habilita nuevamente el guardado
    if (confirmBtn.dataset.confirmed === 'true') {
      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Actualizar Cambios Guardados';
      confirmBtn.dataset.confirmed = 'false';
    }
  }

  checkboxes.forEach((cb) => cb.addEventListener('change', recalculateTotal));
  recalculateTotal();

  // Prevención de doble envío con bloqueo explícito y código único
  confirmBtn.addEventListener('click', () => {
    if (confirmBtn.disabled) return;

    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Procesando de forma segura...';
    confirmFeedback.classList.add('hidden');

    setTimeout(() => {
      const code = `AC-${Math.floor(1000 + Math.random() * 9000)}`;
      confirmBtn.textContent = '✓ Cambios Confirmados';
      confirmBtn.dataset.confirmed = 'true';

      confirmFeedback.classList.remove('hidden');
      confirmFeedback.innerHTML = `
        <strong>✅ ¡Operación confirmada con éxito!</strong><br/>
        Código de respaldo: <strong>${code}</strong>. No necesitas volver a presionar el botón; enviamos el resumen a tu correo.
      `;
    }, 700);
  });

  // Asistente Virtual IA 24/7
  const toggleChat = document.getElementById('btnToggleChat');
  const closeChat = document.getElementById('btnCloseChat');
  const chatWindow = document.getElementById('aiChatWindow');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');

  toggleChat.addEventListener('click', () => {
    const isHidden = chatWindow.classList.toggle('hidden');
    toggleChat.setAttribute('aria-expanded', String(!isHidden));
  });

  closeChat.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
    toggleChat.setAttribute('aria-expanded', 'false');
  });

  document.querySelectorAll('.quick-q').forEach((btn) => {
    btn.addEventListener('click', () => sendChatMessage(btn.dataset.q));
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    sendChatMessage(text);
  });

  function sendChatMessage(text) {
    appendMsg(text, 'user');
    const typing = appendMsg('Consultando estado operativo...', 'bot');

    setTimeout(() => {
      typing.innerHTML = getBotReply(text);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 600);
  }

  function appendMsg(html, sender) {
    const div = document.createElement('div');
    div.className = `msg ${sender}`;
    div.innerHTML = html;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }
}

function getBotReply(question) {
  const q = question.toLowerCase();
  if (q.includes('retraso') || q.includes('demora')) {
    return 'Tu vuelo <strong>LA 2418</strong> saldrá a las <strong>15:20 hrs</strong> por Puerta B14. Si prefieres cambiar al vuelo de las 17:10 hrs, puedes hacerlo sin costo desde la alerta superior.';
  }
  if (q.includes('equipaje') || q.includes('medida')) {
    return 'Tu Tarifa Standard incluye <strong>1 bolso personal</strong> (45x35x20 cm) y <strong>1 maleta de cabina de 10 kg</strong> (55x35x25 cm) por pasajero.';
  }
  if (q.includes('chile') || q.includes('documento')) {
    return 'Para viajar de Perú a Chile solo necesitas tu <strong>DNI vigente</strong> o Pasaporte en buen estado. No se requiere visa para turismo.';
  }
  return 'He verificado tu reserva <strong>#LTM-8942</strong>. Todo está en orden para los 3 pasajeros; recuerda completar el check-in en los próximos 45 minutos.';
}

/* ----------------------------------------------------------------------------
   4. PANTALLA 3: ADULTOS MAYORES E INEXPERTOS TECNOLÓGICOS (DISEÑO INCLUSIVO)
   ---------------------------------------------------------------------------- */
function initSegment3() {
  const output = document.getElementById('inclusiveOutput');
  const btnTicket = document.getElementById('btnBigTicket');
  const btnGuide = document.getElementById('btnBigGuide');
  const btnHelp = document.getElementById('btnBigHelp');

  function bindDownloadButton() {
    const btnDownload = document.getElementById('btnDownloadSim');
    const confirmBox = document.getElementById('downloadConfirmSeg3');
    if (!btnDownload) return;

    btnDownload.addEventListener('click', () => {
      btnDownload.disabled = true;
      btnDownload.textContent = '✓ Boleto Guardado en su Celular';
      confirmBox.classList.remove('hidden');
      confirmBox.textContent =
        '¡Listo, Don Alberto! Su boleto ya quedó guardado. Puede abrirlo en el aeropuerto incluso si no tiene internet.';
    });
  }

  bindDownloadButton();

  btnTicket.addEventListener('click', () => {
    output.innerHTML = `
      <div class="ticket-preview">
        <div class="ticket-top">
          <span>TARJETA DE EMBARQUE LISTA</span>
          <strong>Vuelo LA 2045</strong>
        </div>
        <div class="ticket-body">
          <p><strong>Pasajero:</strong> Alberto Mendoza</p>
          <p><strong>Destino:</strong> Lima → Cusco (Hoy, 4:30 PM)</p>
          <p><strong>Puerta de embarque:</strong> Puerta A4 • <strong>Asiento:</strong> 8A (Pasillo)</p>
        </div>
        <button type="button" class="btn-download-big" id="btnDownloadSim">
          ⬇️ Guardar Boleto en mi Celular (1 Clic)
        </button>
        <div id="downloadConfirmSeg3" class="big-confirm hidden"></div>
      </div>
    `;
    bindDownloadButton();
  });

  btnGuide.addEventListener('click', () => {
    output.innerHTML = `
      <h2 style="color:#0F4C81; margin-bottom:0.75rem;">Lo que debe llevar hoy al aeropuerto:</h2>
      <ul class="clean-list" style="font-size:1.12rem; gap:0.75rem;">
        <li><strong>1. Su DNI original:</strong> Téngalo a la mano junto con su boleto.</li>
        <li><strong>2. Su equipaje:</strong> Puede llevar 1 mochila pequeña y 1 maleta mediana (hasta 10 kilos) sin pagar nada extra.</li>
        <li><strong>3. Hora de llegada:</strong> Llegue a las <strong>2:30 de la tarde</strong> (2 horas antes) para caminar con tranquilidad.</li>
      </ul>
    `;
  });

  btnHelp.addEventListener('click', () => {
    output.innerHTML = `
      <h2 style="color:#0F4C81; margin-bottom:0.75rem;">Acompañamiento Gratuito Activado</h2>
      <p style="margin-bottom:0.8rem;">Hemos registrado su solicitud de <strong>asistencia preferente</strong> para el vuelo LA 2045.</p>
      <p style="margin-bottom:0.8rem;">Al llegar al aeropuerto, acérquese al módulo azul de <strong>Atención Preferente LATAM</strong> y un anfitrión lo acompañará hasta su asiento.</p>
      <div class="big-confirm">📞 Teléfono directo de ayuda humana: <strong>(01) 213-8200</strong> (Opción 1)</div>
    `;
  });
}

/* ----------------------------------------------------------------------------
   5. MODAL DE SUSTENTACIÓN ACADÉMICA IHC
   ---------------------------------------------------------------------------- */
function initResearchModal() {
  const modal = document.getElementById('hciModal');
  document.getElementById('btnOpenResearch').addEventListener('click', () => {
    modal.classList.remove('hidden');
  });
  document.getElementById('btnCloseModal').addEventListener('click', () => {
    modal.classList.add('hidden');
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}
