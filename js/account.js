document.addEventListener('DOMContentLoaded', () => {
  const config = window.SUPABASE_CONFIG;
  const configWarning = document.getElementById('config-warning');
  const notice = document.getElementById('account-notice');
  const accountHero = document.querySelector('.account-hero');
  const authPanel = document.getElementById('auth-panel');
  const dashboard = document.getElementById('account-dashboard');
  const adminDashboard = document.getElementById('admin-dashboard');

  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginSubmit = document.getElementById('login-submit');
  const signupSubmit = document.getElementById('signup-submit');

  const requestForm = document.getElementById('request-form');
  const submitButton = document.getElementById('submit-request');
  const requestNotice = document.getElementById('request-notice');
  const successPanel = document.getElementById('request-success');
  const serviceOptions = document.getElementById('service-options');
  const currencySelect = document.getElementById('request-currency');
  const requestList = document.getElementById('request-list');
  const requestsEmpty = document.getElementById('requests-empty');
  const panelNew = document.getElementById('panel-new');
  const panelList = document.getElementById('panel-list');
  const toggleSend = document.getElementById('toggle-send');
  const toggleHistory = document.getElementById('toggle-history');

  const adminPlaceholder = document.getElementById('admin-placeholder');
  const statTotal = document.getElementById('stat-total');
  const statPendiente = document.getElementById('stat-pendiente');
  const statProceso = document.getElementById('stat-proceso');
  const statEntregada = document.getElementById('stat-entregada');

  const listHeading = document.getElementById('list-heading');
  const progressView = document.getElementById('progress-view');
  const userGantt = document.getElementById('user-gantt');
  const userGanttEmpty = document.getElementById('user-gantt-empty');

  const adminRequestList = document.getElementById('admin-request-list');
  const adminEmpty = document.getElementById('admin-empty');
  const adminDetail = document.getElementById('admin-detail');
  const adminGantt = document.getElementById('admin-gantt');
  const adminTasksEmpty = document.getElementById('admin-tasks-empty');
  const adminStatusSelect = document.getElementById('admin-request-status');
  const taskForm = document.getElementById('task-form');
  const taskSubmit = document.getElementById('task-submit');
  const taskCancel = document.getElementById('task-cancel');
  const taskDelete = document.getElementById('task-delete');
  const taskHint = document.getElementById('task-form-hint');
  const taskTitle = document.getElementById('task-title');
  const taskStart = document.getElementById('task-start');
  const taskEnd = document.getElementById('task-end');
  const taskStatus = document.getElementById('task-status');
  const taskProgress = document.getElementById('task-progress');

  const SESSION_KEY = 'fresi-session';
  const TASK_HINT_DEFAULT = 'Cada tarea que agregues aparece en el Gantt y el cliente la verá como un avance.';

  // Precios provisionales de demostración. Edita estos valores con las tarifas reales.
  const servicePrices = [
    { id: 'concept-art', name: 'Diseño de personajes y concept art', cop: 180000, usd: 50 },
    { id: 'editorial', name: 'Ilustración editorial', cop: 150000, usd: 42 },
    { id: 'narrativa', name: 'Ilustración narrativa por encargo', cop: 200000, usd: 55 },
    { id: 'identidad', name: 'Identidad ilustrada para proyectos', cop: 350000, usd: 95 },
    { id: 'digital', name: 'Piezas para redes y web', cop: 120000, usd: 34 },
    { id: 'direccion-arte', name: 'Apoyo en dirección de arte', cop: 250000, usd: 68 }
  ];

  let supabaseClient = null;
  let session = null;

  // Estado de la vista admin y del Gantt.
  let activeRequest = null;
  let adminTasks = [];
  let editingTaskId = null;
  let currentUserRequests = [];

  function setNotice(message, type = 'info') {
    if (!notice) return;
    notice.textContent = message;
    notice.className = `account-notice is-${type}`;
    notice.hidden = !message;
  }

  /* ---------------- Animaciones (GSAP, con respeto a reduced-motion) ---------------- */

  function motionOK() {
    return Boolean(window.gsap) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function animateList(container) {
    if (!motionOK() || !container || !container.children.length) return;
    window.gsap.from(container.children, {
      y: 14,
      autoAlpha: 0,
      duration: 0.4,
      stagger: 0.05,
      ease: 'power1.out',
      clearProps: 'all'
    });
  }

  function animatePanelOpen(panel, toggle) {
    if (!panel) return;
    const chevron = toggle?.querySelector('.block-chevron');
    panel.hidden = false;
    if (!motionOK()) {
      if (chevron && window.gsap) window.gsap.set(chevron, { rotation: 180 });
      return;
    }
    if (chevron) window.gsap.to(chevron, { rotation: 180, duration: 0.35, ease: 'power2.out' });
    window.gsap.killTweensOf(panel);
    window.gsap.fromTo(
      panel,
      { height: 0, autoAlpha: 0, overflow: 'hidden' },
      { height: 'auto', autoAlpha: 1, duration: 0.45, ease: 'power2.inOut', clearProps: 'height,overflow' }
    );
  }

  function animatePanelClose(panel, toggle) {
    if (!panel || panel.hidden) return;
    const chevron = toggle?.querySelector('.block-chevron');
    if (!motionOK()) {
      if (chevron && window.gsap) window.gsap.set(chevron, { rotation: 0 });
      panel.hidden = true;
      if (window.gsap) window.gsap.set(panel, { clearProps: 'all' });
      return;
    }
    if (chevron) window.gsap.to(chevron, { rotation: 0, duration: 0.3, ease: 'power2.out' });
    window.gsap.killTweensOf(panel);
    window.gsap.to(panel, {
      height: 0,
      autoAlpha: 0,
      duration: 0.35,
      ease: 'power2.inOut',
      onComplete: () => {
        panel.hidden = true;
        window.gsap.set(panel, { clearProps: 'all' });
      }
    });
  }

  function resetBlocks() {
    [
      [panelNew, toggleSend],
      [panelList, toggleHistory]
    ].forEach(([panel, toggle]) => {
      if (!panel) return;
      if (window.gsap) {
        window.gsap.killTweensOf(panel);
        window.gsap.set(panel, { clearProps: 'all' });
        const chevron = toggle?.querySelector('.block-chevron');
        if (chevron) window.gsap.set(chevron, { clearProps: 'rotation' });
      }
      panel.hidden = true;
      toggle?.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleBlock(which) {
    const panel = which === 'send' ? panelNew : panelList;
    const other = which === 'send' ? panelList : panelNew;
    const toggle = which === 'send' ? toggleSend : toggleHistory;
    const otherToggle = which === 'send' ? toggleHistory : toggleSend;

    if (panel?.hidden) {
      animatePanelOpen(panel, toggle);
      toggle?.setAttribute('aria-expanded', 'true');
      animatePanelClose(other, otherToggle);
      otherToggle?.setAttribute('aria-expanded', 'false');
      if (which === 'history') loadRequests();
    } else {
      animatePanelClose(panel, toggle);
      toggle?.setAttribute('aria-expanded', 'false');
    }
  }

  function openHistoryBlock() {
    if (panelNew && !panelNew.hidden) {
      animatePanelClose(panelNew, toggleSend);
      toggleSend?.setAttribute('aria-expanded', 'false');
    }
    if (panelList?.hidden) {
      animatePanelOpen(panelList, toggleHistory);
      toggleHistory?.setAttribute('aria-expanded', 'true');
    }
    loadRequests();
  }

  function animateGantt(container) {
    if (!motionOK() || !container) return;
    const bars = container.querySelectorAll('.gantt-bar');
    const fills = container.querySelectorAll('.gantt-fill');
    if (!bars.length) return;
    window.gsap.from(bars, {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 0.55,
      stagger: 0.07,
      ease: 'power2.out',
      clearProps: 'transform'
    });
    window.gsap.from(fills, {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 0.5,
      stagger: 0.07,
      delay: 0.2,
      ease: 'power2.out',
      clearProps: 'transform'
    });
  }

  function animateDetailIn() {
    if (!motionOK() || !adminDetail) return;
    window.gsap.from(adminDetail, { x: 24, autoAlpha: 0, duration: 0.45, ease: 'power2.out', clearProps: 'all' });
  }

  function animateStats() {
    if (!motionOK()) return;
    const cards = adminDashboard?.querySelectorAll('.stat-card');
    if (!cards?.length) return;
    window.gsap.from(cards, {
      y: -10,
      autoAlpha: 0,
      duration: 0.45,
      stagger: 0.08,
      ease: 'back.out(1.6)',
      clearProps: 'all'
    });
  }

  function formatMoney(amount, currency) {
    return new Intl.NumberFormat(currency === 'COP' ? 'es-CO' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'COP' ? 0 : 2
    }).format(Number(amount) || 0);
  }

  const fullDateFormatter = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
  const shortDateFormatter = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });

  function formatDate(value) {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? fullDateFormatter.format(date) : 'Sin fecha';
  }

  function formatShortDate(value) {
    const date = value instanceof Date ? value : parseDateOnly(value);
    return date && !Number.isNaN(date.getTime()) ? shortDateFormatter.format(date) : '';
  }

  function parseDateOnly(value) {
    const [year, month, day] = String(value || '').split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
  }

  function addDays(date, amount) {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  }

  function daysBetween(from, to) {
    return Math.round((to.getTime() - from.getTime()) / 86400000);
  }

  function clampPercent(value) {
    return Math.min(100, Math.max(0, Number.parseInt(value, 10) || 0));
  }

  function statusSlug(status) {
    const value = String(status || 'pendiente').toLowerCase();
    if (value.includes('curso')) return 'en-curso';
    if (value.includes('complet') || value.includes('entreg')) return 'completada';
    return 'pendiente';
  }

  function summaryText(row) {
    const services = Array.isArray(row.selected_services) ? row.selected_services : [];
    const names = services.map((service) => `${service.name} ×${service.quantity}`).join(' · ');
    return `${names || 'Servicios'} · ${formatMoney(row.estimated_total, row.currency || 'COP')}`;
  }

  function normalizeUser(value) {
    if (Array.isArray(value)) return value[0] || null;
    return value && typeof value === 'object' ? value : null;
  }

  /* ---------------- Sesión local (sin Auth de Supabase) ---------------- */

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeSession(user) {
    session = {
      id: user.id,
      full_name: user.full_name || '',
      email: user.email || '',
      rol: user.rol === 'admin' ? 'admin' : 'user'
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    session = null;
    localStorage.removeItem(SESSION_KEY);
  }

  async function refreshRol() {
    if (!supabaseClient || !session?.id) return;
    try {
      const { data } = await supabaseClient
        .from('users')
        .select('rol, full_name, email')
        .eq('id', session.id)
        .limit(1);
      const row = Array.isArray(data) ? data[0] : data;
      if (row) {
        session = {
          ...session,
          rol: row.rol === 'admin' ? 'admin' : 'user',
          full_name: row.full_name || session.full_name,
          email: row.email || session.email
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    } catch (error) {
      console.warn('No se pudo refrescar el rol:', error);
    }
  }

  function setAdminMode(active) {
    document.body.classList.toggle('is-admin-mode', Boolean(active));
  }

  function setHeroVisible(visible) {
    if (accountHero) accountHero.hidden = !visible;
  }

  function showAuth() {
    collapseGantt();
    setAdminMode(false);
    setHeroVisible(true);
    if (authPanel) authPanel.hidden = false;
    if (dashboard) dashboard.hidden = true;
    if (adminDashboard) adminDashboard.hidden = true;
  }

  function showDashboard() {
    collapseGantt();
    setAdminMode(false);
    setHeroVisible(false);
    if (authPanel) authPanel.hidden = true;
    if (dashboard) dashboard.hidden = false;
    if (adminDashboard) adminDashboard.hidden = true;
    const greeting = document.getElementById('dashboard-greeting');
    const emailLine = document.getElementById('dashboard-email');
    if (greeting) greeting.textContent = `Hola, ${session?.full_name || 'de nuevo'}`;
    if (emailLine) emailLine.textContent = session?.email || '';
    // Los dos bloques entran plegados: los precios no se ven hasta abrir «Enviar solicitud».
    resetBlocks();
  }

  function showAdmin() {
    collapseGantt();
    setAdminMode(true);
    setHeroVisible(false);
    if (authPanel) authPanel.hidden = true;
    if (dashboard) dashboard.hidden = true;
    if (adminDashboard) adminDashboard.hidden = false;
    const greeting = document.getElementById('admin-greeting');
    const emailLine = document.getElementById('admin-email');
    if (greeting) greeting.textContent = `Hola, ${session?.full_name || 'admin'}`;
    if (emailLine) emailLine.textContent = session?.email || '';
    loadAdminRequests();
  }

  function routeSession() {
    if (session?.rol === 'admin') {
      showAdmin();
    } else {
      showDashboard();
    }
  }

  /* ---------------- Servicios y estimado ---------------- */

  function getSelectedServices() {
    const currency = currencySelect?.value || 'COP';
    return servicePrices.flatMap((service) => {
      const checkbox = document.getElementById(`service-${service.id}`);
      if (!checkbox?.checked) return [];
      const quantityInput = document.getElementById(`quantity-${service.id}`);
      const quantity = Math.min(10, Math.max(1, Number.parseInt(quantityInput?.value || '1', 10) || 1));
      const unitPrice = currency === 'USD' ? service.usd : service.cop;
      return [{ id: service.id, name: service.name, quantity, unit_price: unitPrice }];
    });
  }

  function updateEstimate() {
    const currency = currencySelect?.value || 'COP';
    const total = getSelectedServices().reduce((sum, service) => sum + service.unit_price * service.quantity, 0);
    const estimate = document.getElementById('estimated-total');
    if (estimate) estimate.textContent = formatMoney(total, currency);
  }

  function renderServiceOptions() {
    if (!serviceOptions || !currencySelect) return;
    const previous = new Map(getSelectedServices().map((service) => [service.id, service.quantity]));
    const currency = currencySelect.value;
    serviceOptions.replaceChildren();

    servicePrices.forEach((service) => {
      const option = document.createElement('div');
      option.className = 'account-service-option';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `service-${service.id}`;
      checkbox.checked = previous.has(service.id);
      checkbox.setAttribute('aria-label', `Seleccionar ${service.name}`);

      const copy = document.createElement('label');
      copy.className = 'account-service-copy';
      copy.htmlFor = checkbox.id;
      const title = document.createElement('strong');
      title.textContent = service.name;
      const price = document.createElement('span');
      price.className = 'account-service-price';
      price.textContent = `${formatMoney(currency === 'USD' ? service.usd : service.cop, currency)} / unidad`;
      copy.append(title, price);

      const quantity = document.createElement('input');
      quantity.type = 'number';
      quantity.id = `quantity-${service.id}`;
      quantity.className = 'service-quantity';
      quantity.min = '1';
      quantity.max = '10';
      quantity.value = String(previous.get(service.id) || 1);
      quantity.hidden = !checkbox.checked;
      quantity.setAttribute('aria-label', `Cantidad para ${service.name}`);

      checkbox.addEventListener('change', () => {
        quantity.hidden = !checkbox.checked;
        updateEstimate();
      });
      quantity.addEventListener('input', updateEstimate);
      option.append(checkbox, copy, quantity);
      serviceOptions.appendChild(option);
    });
    updateEstimate();
  }

  /* ---------------- Pestañas ---------------- */

  function switchAuthTab(tab) {
    const showLogin = tab === 'login';
    if (tabLogin) {
      tabLogin.classList.toggle('is-selected', showLogin);
      tabLogin.setAttribute('aria-selected', String(showLogin));
    }
    if (tabSignup) {
      tabSignup.classList.toggle('is-selected', !showLogin);
      tabSignup.setAttribute('aria-selected', String(!showLogin));
    }
    if (loginForm) loginForm.hidden = !showLogin;
    if (signupForm) signupForm.hidden = showLogin;
    setNotice('');
  }

  /* ---------------- Registro e inicio de sesión ---------------- */

  function isConfigReady() {
    return Boolean(
      config &&
      window.supabase?.createClient &&
      typeof config.url === 'string' &&
      typeof config.anonKey === 'string' &&
      config.url.startsWith('https://') &&
      !config.url.includes('YOUR_PROJECT_REF') &&
      config.anonKey.length > 20 &&
      !config.anonKey.includes('YOUR_SUPABASE')
    );
  }

  async function handleLogin(event) {
    event.preventDefault();
    if (!supabaseClient) return;

    const email = String(document.getElementById('login-email')?.value || '').trim().toLowerCase();
    const password = String(document.getElementById('login-password')?.value || '');

    if (!email || !password) {
      setNotice('Escribe tu correo y tu contraseña.', 'error');
      return;
    }

    loginSubmit.disabled = true;
    setNotice('Revisando tu cuenta…');

    // SELECT sobre public.users filtrando por correo: la contraseña se compara en este navegador.
    const { data, error } = await supabaseClient
      .from('users')
      .select('id, full_name, email, pass, rol')
      .eq('email', email)
      .limit(1);

    loginSubmit.disabled = false;

    if (error) {
      console.error('Login select failed:', error);
      setNotice('No se pudo consultar la tabla users. Revisa la conexión, las columnas email/pass/rol y los permisos de SELECT.', 'error');
      return;
    }

    const user = Array.isArray(data) ? data[0] : data;
    if (!user) {
      setNotice('No existe ninguna cuenta con ese correo. Crea tu cuenta primero.', 'error');
      return;
    }
    if (String(user.pass ?? '') !== password) {
      setNotice('La contraseña no coincide con la registrada.', 'error');
      return;
    }

    writeSession(user);
    setNotice('');
    routeSession();
  }

  async function handleSignup(event) {
    event.preventDefault();
    if (!supabaseClient) return;

    const fullName = String(document.getElementById('signup-name')?.value || '').trim();
    const phone = String(document.getElementById('signup-phone')?.value || '').trim();
    const email = String(document.getElementById('signup-email')?.value || '').trim().toLowerCase();
    const password = String(document.getElementById('signup-password')?.value || '');
    const confirm = String(document.getElementById('signup-confirm')?.value || '');

    if (fullName.length < 2 || fullName.length > 120) {
      setNotice('Escribe tu nombre (entre 2 y 120 caracteres).', 'error');
      return;
    }
    if (!document.getElementById('signup-email')?.validity.valid) {
      setNotice('Escribe un correo electrónico válido.', 'error');
      return;
    }
    if (phone.length > 40) {
      setNotice('El teléfono no debe superar los 40 caracteres.', 'error');
      return;
    }
    if (password.length < 6) {
      setNotice('La contraseña debe tener al menos 6 caracteres.', 'error');
      return;
    }
    if (password !== confirm) {
      setNotice('Las contraseñas no coinciden.', 'error');
      return;
    }

    signupSubmit.disabled = true;
    setNotice('Creando tu cuenta…');

    // Primero comprobamos que el correo no esté registrado.
    const { data: existing, error: checkError } = await supabaseClient
      .from('users')
      .select('id')
      .eq('email', email)
      .limit(1);

    if (checkError) {
      signupSubmit.disabled = false;
      console.error('Signup check failed:', checkError);
      setNotice('No se pudo consultar la tabla users. Revisa permisos de SELECT y las columnas email/pass.', 'error');
      return;
    }
    if (Array.isArray(existing) && existing.length > 0) {
      signupSubmit.disabled = false;
      setNotice('Ese correo ya tiene una cuenta. Inicia sesión en su lugar.', 'error');
      return;
    }

    // INSERT de la cuenta. La contraseña queda tal cual en la columna pass (MVP sin cifrado).
    // El rol nace como 'user' por defecto en la base de datos.
    const { data: created, error: insertError } = await supabaseClient
      .from('users')
      .insert({
        full_name: fullName,
        email,
        phone: phone || null,
        pass: password
      })
      .select('id, full_name, email, rol')
      .limit(1);

    signupSubmit.disabled = false;

    if (insertError) {
      console.error('Signup insert failed:', insertError);
      if (insertError.code === '23505') {
        setNotice('Ese correo ya tiene una cuenta. Inicia sesión en su lugar.', 'error');
      } else {
        setNotice('No se pudo crear la cuenta. Revisa que existan las columnas full_name, email, phone, pass y rol en public.users.', 'error');
      }
      return;
    }

    const user = Array.isArray(created) ? created[0] : created;
    if (!user?.id) {
      setNotice('Cuenta creada. Ahora inicia sesión con tu correo y contraseña.', 'success');
      switchAuthTab('login');
      return;
    }

    writeSession(user);
    setNotice('');
    routeSession();
  }

  function handleLogout() {
    collapseGantt();
    clearSession();
    activeRequest = null;
    adminTasks = [];
    if (adminDetail) adminDetail.hidden = true;
    if (adminPlaceholder) adminPlaceholder.hidden = false;
    resetTaskForm();
    switchAuthTab('login');
    showAuth();
    setNotice('Sesión cerrada.', 'success');
  }

  /* ---------------- Diagrama de Gantt ---------------- */

  let ganttBackdrop = null;

  function collapseGantt() {
    document.querySelectorAll('.gantt.is-expanded').forEach((gantt) => {
      gantt.classList.remove('is-expanded');
      const button = gantt.querySelector('.gantt-expand');
      if (button) {
        button.textContent = 'Expandir';
        button.setAttribute('aria-expanded', 'false');
      }
    });
    if (ganttBackdrop) {
      ganttBackdrop.remove();
      ganttBackdrop = null;
    }
    document.body.style.removeProperty('overflow');
  }

  function toggleGanttExpand(gantt) {
    if (!gantt) return;
    const expanding = !gantt.classList.contains('is-expanded');
    collapseGantt();
    if (!expanding) return;

    gantt.classList.add('is-expanded');
    const button = gantt.querySelector('.gantt-expand');
    if (button) {
      button.textContent = 'Contraer';
      button.setAttribute('aria-expanded', 'true');
    }

    if (!ganttBackdrop) {
      ganttBackdrop = document.createElement('div');
      ganttBackdrop.className = 'gantt-backdrop';
      ganttBackdrop.addEventListener('click', collapseGantt);
      document.body.appendChild(ganttBackdrop);
    }
    document.body.style.overflow = 'hidden';

    if (motionOK()) {
      window.gsap.from(gantt, { autoAlpha: 0, scale: 0.97, duration: 0.35, ease: 'power2.out', clearProps: 'all' });
      window.gsap.from(gantt.querySelectorAll('.gantt-bar'), {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.5,
        stagger: 0.06,
        delay: 0.12,
        ease: 'power2.out',
        clearProps: 'transform'
      });
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') collapseGantt();
  });

  function renderGantt(container, tasks, { editable = false, onPick = null } = {}) {
    if (!container) return;
    // Si algo ya está expandido (y se vuelve a pintar), se cierra para no dejar el fondo huérfano.
    collapseGantt();
    container.replaceChildren();

    const parsed = (tasks || [])
      .map((task) => ({ ...task, startDate: parseDateOnly(task.start_date), endDate: parseDateOnly(task.end_date) }))
      .filter((task) => task.startDate && task.endDate)
      .sort((a, b) => a.startDate - b.startDate || a.endDate - b.endDate || (a.order_index || 0) - (b.order_index || 0));

    if (!parsed.length) return;

    const minDate = new Date(Math.min(...parsed.map((task) => task.startDate.getTime())));
    const maxDate = new Date(Math.max(...parsed.map((task) => task.endDate.getTime())));
    const totalDays = daysBetween(minDate, maxDate) + 1;

    // Barra superior: rango de fechas + botón de expandir.
    const toolbar = document.createElement('div');
    toolbar.className = 'gantt-toolbar';
    const summary = document.createElement('span');
    summary.className = 'gantt-summary';
    summary.textContent = `${parsed.length} ${parsed.length === 1 ? 'etapa' : 'etapas'} · ${formatShortDate(minDate)} → ${formatShortDate(maxDate)}`;
    const expandButton = document.createElement('button');
    expandButton.type = 'button';
    expandButton.className = 'gantt-expand';
    expandButton.textContent = 'Expandir';
    expandButton.setAttribute('aria-expanded', 'false');
    expandButton.setAttribute('aria-label', 'Expandir el diagrama de Gantt a pantalla completa');
    expandButton.addEventListener('click', () => toggleGanttExpand(container));
    toolbar.append(summary, expandButton);
    container.appendChild(toolbar);

    const scroll = document.createElement('div');
    scroll.className = 'gantt-scroll';
    const grid = document.createElement('div');
    grid.className = 'gantt-grid';
    grid.style.setProperty('--gantt-days', String(totalDays));

    // Escala de fechas.
    const header = document.createElement('div');
    header.className = 'gantt-row gantt-header';
    const headLabel = document.createElement('div');
    headLabel.className = 'gantt-label-col';
    headLabel.textContent = 'Tarea';
    headLabel.style.gridColumn = '1';
    header.appendChild(headLabel);
    for (let index = 0; index < totalDays; index += 1) {
      const cell = document.createElement('div');
      cell.className = 'gantt-cell';
      cell.style.gridColumn = String(index + 2);
      const day = addDays(minDate, index);
      if (index === 0 || day.getDate() === 1) {
        cell.textContent = day.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '');
      } else if (totalDays <= 21) {
        cell.textContent = String(day.getDate());
      }
      header.appendChild(cell);
    }
    grid.appendChild(header);

    parsed.forEach((task) => {
      const row = document.createElement('div');
      row.className = 'gantt-row';
      const startIndex = daysBetween(minDate, task.startDate);
      const endIndex = daysBetween(minDate, task.endDate);
      const progress = clampPercent(task.progress);

      const label = document.createElement('div');
      label.className = 'gantt-label-col';
      label.style.gridColumn = '1';
      const title = document.createElement('strong');
      title.textContent = task.title || 'Tarea';
      const meta = document.createElement('span');
      meta.className = 'gantt-meta';
      const chip = document.createElement('span');
      chip.className = 'request-status';
      chip.textContent = task.status || 'pendiente';
      const percent = document.createElement('span');
      percent.textContent = `${progress}%`;
      meta.append(chip, percent);
      const dates = document.createElement('span');
      dates.className = 'gantt-dates';
      dates.textContent = `${formatShortDate(task.startDate)} → ${formatShortDate(task.endDate)}`;
      label.append(title, meta, dates);
      row.appendChild(label);

      for (let index = 0; index < totalDays; index += 1) {
        const cell = document.createElement('div');
        cell.className = 'gantt-cell';
        cell.style.gridColumn = String(index + 2);
        row.appendChild(cell);
      }

      const bar = document.createElement('div');
      bar.className = `gantt-bar gantt-${statusSlug(task.status)}`;
      bar.style.gridColumn = `${startIndex + 2} / ${endIndex + 3}`;
      bar.setAttribute('title', `${task.title || 'Tarea'} · ${progress}%`);
      const fill = document.createElement('span');
      fill.className = 'gantt-fill';
      fill.style.width = `${progress}%`;
      bar.appendChild(fill);
      row.appendChild(bar);

      if (editable && typeof onPick === 'function') {
        row.classList.add('is-pickable');
        row.tabIndex = 0;
        row.setAttribute('role', 'button');
        row.setAttribute('aria-label', `Editar la tarea ${task.title || ''}`);
        row.addEventListener('click', () => onPick(task));
        row.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onPick(task);
          }
        });
        if (editingTaskId && editingTaskId === task.id) row.classList.add('is-editing');
      }

      grid.appendChild(row);
    });

    scroll.appendChild(grid);
    container.appendChild(scroll);
  }

  /* ---------------- Solicitudes del usuario ---------------- */

  async function handleSubmitRequest(event) {
    event.preventDefault();

    const setRequestNotice = (message, type = 'info') => {
      if (!requestNotice) return;
      requestNotice.textContent = message;
      requestNotice.className = `account-notice is-${type}`;
      requestNotice.hidden = !message;
      if (message) {
        requestNotice.scrollIntoView({ block: 'nearest', behavior: motionOK() ? 'smooth' : 'auto' });
        if (motionOK()) {
          window.gsap.from(requestNotice, { y: -8, autoAlpha: 0, duration: 0.3, ease: 'power1.out', clearProps: 'all' });
        }
      }
    };

    if (!supabaseClient) {
      setRequestNotice('Supabase no está conectado. Revisa js/supabase-config.js.', 'error');
      return;
    }
    if (!session?.id) {
      setRequestNotice('Tu sesión expiró. Cierra sesión y vuelve a entrar para enviar la solicitud.', 'error');
      return;
    }

    const description = String(document.getElementById('request-details')?.value || '').trim();
    const currency = currencySelect?.value || 'COP';
    const selectedServices = getSelectedServices();

    if (selectedServices.length === 0) {
      setRequestNotice('Selecciona al menos un servicio.', 'error');
      return;
    }
    if (description.length < 10 || description.length > 2000) {
      setRequestNotice('Describe tu idea en un texto de entre 10 y 2000 caracteres.', 'error');
      return;
    }

    const estimatedTotal = selectedServices.reduce(
      (sum, service) => sum + service.unit_price * service.quantity,
      0
    );

    submitButton.disabled = true;
    setRequestNotice('Enviando tu solicitud…');

    // Un solo INSERT: solo viaja el user_id de la sesión, no nombre/correo/teléfono.
    const { error } = await supabaseClient.from('requests').insert({
      user_id: session.id,
      selected_services: selectedServices,
      currency,
      estimated_total: estimatedTotal,
      description
    });

    submitButton.disabled = false;

    if (error) {
      console.error('Request insert failed:', error);
      setRequestNotice('No se pudo enviar. Revisa la conexión, las columnas de public.requests y la política de INSERT.', 'error');
      return;
    }

    setRequestNotice('');
    requestForm.reset();
    serviceOptions?.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
      checkbox.checked = false;
    });
    serviceOptions?.querySelectorAll('.service-quantity').forEach((input) => {
      input.hidden = true;
    });
    updateEstimate();
    if (successPanel) {
      successPanel.hidden = false;
      if (motionOK()) {
        window.gsap.from(successPanel, { scale: 0.9, autoAlpha: 0, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'all' });
      }
    }
    loadRequests();
  }

  function renderRequests(rows) {
    currentUserRequests = Array.isArray(rows) ? rows : [];
    if (!requestList) return;
    requestList.replaceChildren();

    const empty = currentUserRequests.length === 0;
    if (requestsEmpty) requestsEmpty.hidden = !empty;
    if (empty) return;

    currentUserRequests.forEach((row) => {
      const item = document.createElement('article');
      item.className = 'request-history-item';

      const heading = document.createElement('div');
      heading.className = 'request-history-heading';
      const date = document.createElement('span');
      date.textContent = formatDate(row.created_at);
      const status = document.createElement('span');
      status.className = 'request-status';
      status.textContent = row.status || 'pendiente';
      heading.append(date, status);

      const description = document.createElement('p');
      description.textContent = row.description || '';

      const summary = document.createElement('strong');
      summary.textContent = summaryText(row);

      const actions = document.createElement('div');
      actions.className = 'request-item-actions';
      const progressButton = document.createElement('button');
      progressButton.type = 'button';
      progressButton.className = 'button is-small account-outline-button';
      progressButton.textContent = 'Ver avances';
      progressButton.addEventListener('click', () => openProgress(row));
      actions.appendChild(progressButton);

      item.append(heading, description, summary, actions);
      requestList.appendChild(item);
    });

    animateList(requestList);
  }

  async function loadRequests() {
    if (!supabaseClient || !session?.id) return;

    // Volver a la lista siempre que se recargue el historial.
    if (progressView) progressView.hidden = true;
    if (listHeading) listHeading.hidden = false;
    if (requestList) {
      requestList.hidden = false;
      requestList.replaceChildren();
    }
    if (requestsEmpty) requestsEmpty.hidden = true;
    setNotice('Cargando tus solicitudes…');

    const { data, error } = await supabaseClient
      .from('requests')
      .select('id, selected_services, currency, estimated_total, description, status, created_at')
      .eq('user_id', session.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Requests select failed:', error);
      setNotice('No se pudo leer la tabla requests. Revisa la política de SELECT y la columna user_id.', 'error');
      return;
    }

    setNotice('');
    renderRequests(data);
  }

  async function openProgress(row) {
    if (!supabaseClient) return;

    if (listHeading) listHeading.hidden = true;
    if (requestList) requestList.hidden = true;
    if (requestsEmpty) requestsEmpty.hidden = true;
    if (progressView) progressView.hidden = false;

    const title = document.getElementById('progress-title');
    const date = document.getElementById('progress-date');
    const status = document.getElementById('progress-status');
    const description = document.getElementById('progress-description');
    const summary = document.getElementById('progress-summary');
    if (title) title.textContent = 'Tu solicitud';
    if (date) date.textContent = `Enviada el ${formatDate(row.created_at)}`;
    if (status) status.textContent = row.status || 'pendiente';
    if (description) description.textContent = row.description || '';
    if (summary) summary.textContent = summaryText(row);

    if (userGantt) userGantt.replaceChildren();
    if (userGanttEmpty) userGanttEmpty.hidden = true;
    setNotice('Cargando avances…');

    const { data, error } = await supabaseClient
      .from('tasks')
      .select('*')
      .eq('request_id', row.id)
      .order('start_date', { ascending: true });

    if (error) {
      console.error('Tasks select failed:', error);
      setNotice('No se pudo cargar el flujo de trabajo. Revisa la tabla tasks y sus permisos.', 'error');
      return;
    }

    setNotice('');
    if (!data || data.length === 0) {
      if (userGanttEmpty) userGanttEmpty.hidden = false;
      return;
    }
    renderGantt(userGantt, data, { editable: false });
    animateGantt(userGantt);
  }

  /* ---------------- Vista de administración ---------------- */

  async function loadAdminRequests() {
    if (!supabaseClient) return;

    if (adminRequestList) adminRequestList.replaceChildren();
    if (adminEmpty) adminEmpty.hidden = true;
    setNotice('Cargando solicitudes…');

    // El join con users funciona por la FK requests.user_id → users.id.
    const { data, error } = await supabaseClient
      .from('requests')
      .select('id, status, created_at, description, selected_services, currency, estimated_total, user_id, users(full_name, email)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Admin requests select failed:', error);
      setNotice('No se pudo leer las solicitudes. Revisa la relación user_id → users (FK) y los permisos de SELECT.', 'error');
      return;
    }

    setNotice('');
    renderAdminRequests(data || []);
    renderStats(data || []);
    animateStats();
  }

  function renderStats(rows) {
    const list = Array.isArray(rows) ? rows : [];
    const statusOf = (row) => String(row.status || 'pendiente').toLowerCase();
    if (statTotal) statTotal.textContent = String(list.length);
    if (statPendiente) statPendiente.textContent = String(list.filter((row) => statusOf(row) === 'pendiente').length);
    if (statProceso) statProceso.textContent = String(list.filter((row) => statusOf(row).includes('proceso')).length);
    if (statEntregada) statEntregada.textContent = String(list.filter((row) => statusOf(row).includes('entregad')).length);
  }

  function renderAdminRequests(rows) {
    if (!adminRequestList) return;
    adminRequestList.replaceChildren();
    if (adminEmpty) adminEmpty.hidden = rows.length > 0;

    const statusSlugAdmin = (value) => {
      const slug = String(value || '').toLowerCase();
      if (slug.includes('entregad')) return 'is-entregada';
      if (slug.includes('proceso')) return 'is-proceso';
      return 'is-pendiente';
    };

    rows.forEach((row) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'admin-request-item';
      item.dataset.requestId = String(row.id);
      if (activeRequest && activeRequest.id === row.id) item.classList.add('is-active');

      const meta = document.createElement('div');
      meta.className = 'admin-request-meta';
      const who = document.createElement('strong');
      const userInfo = normalizeUser(row.users);
      who.textContent = userInfo?.full_name || 'Cliente';
      const when = document.createElement('span');
      when.textContent = formatDate(row.created_at);
      meta.append(who, when);

      const email = document.createElement('span');
      email.className = 'admin-request-email';
      email.textContent = userInfo?.email || '';

      const description = document.createElement('p');
      description.textContent = row.description || '';

      const footer = document.createElement('div');
      footer.className = 'admin-request-meta';
      const status = document.createElement('span');
      status.className = `request-status ${statusSlugAdmin(row.status)}`;
      status.textContent = row.status || 'pendiente';
      const summary = document.createElement('span');
      summary.className = 'admin-request-total';
      summary.textContent = formatMoney(row.estimated_total, row.currency || 'COP');
      footer.append(status, summary);

      item.append(meta, email, description, footer);
      item.addEventListener('click', () => openAdminRequest(row));
      adminRequestList.appendChild(item);
    });

    animateList(adminRequestList);
  }

  async function openAdminRequest(row) {
    activeRequest = row;
    const userInfo = normalizeUser(row.users);
    const client = document.getElementById('detail-client');
    const description = document.getElementById('detail-description');
    const summary = document.getElementById('detail-summary');
    const date = document.getElementById('detail-date');
    if (client) client.textContent = userInfo ? `${userInfo.full_name} · ${userInfo.email}` : 'Cliente';
    if (description) description.textContent = row.description || '';
    if (summary) summary.textContent = summaryText(row);
    if (date) date.textContent = `Enviada el ${formatDate(row.created_at)}`;
    if (adminStatusSelect) {
      const allowed = ['pendiente', 'en proceso', 'entregada'];
      adminStatusSelect.value = allowed.includes(row.status) ? row.status : 'pendiente';
    }

    if (adminPlaceholder) adminPlaceholder.hidden = true;
    if (adminDetail) adminDetail.hidden = false;
    adminTasks = [];
    resetTaskForm();
    highlightActiveRequest(row.id);
    animateDetailIn();
    await loadAdminTasks();
  }

  function highlightActiveRequest(requestId) {
    if (!adminRequestList) return;
    adminRequestList.querySelectorAll('.admin-request-item').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.requestId === requestId);
    });
  }

  async function loadAdminTasks() {
    if (!supabaseClient || !activeRequest) return;

    if (adminGantt) adminGantt.replaceChildren();
    if (adminTasksEmpty) adminTasksEmpty.hidden = true;
    setNotice('Cargando el flujo de trabajo…');

    const { data, error } = await supabaseClient
      .from('tasks')
      .select('*')
      .eq('request_id', activeRequest.id)
      .order('order_index', { ascending: true })
      .order('start_date', { ascending: true });

    if (error) {
      console.error('Admin tasks select failed:', error);
      setNotice('No se pudo leer la tabla tasks. Revisa la tabla y sus permisos.', 'error');
      return;
    }

    setNotice('');
    adminTasks = data || [];
    if (adminTasksEmpty) adminTasksEmpty.hidden = adminTasks.length > 0;
    renderGantt(adminGantt, adminTasks, { editable: true, onPick: loadTaskIntoForm });
    animateGantt(adminGantt);
  }

  function loadTaskIntoForm(task) {
    editingTaskId = task.id;
    if (taskTitle) taskTitle.value = task.title || '';
    if (taskStart) taskStart.value = task.start_date || '';
    if (taskEnd) taskEnd.value = task.end_date || '';
    if (taskStatus) taskStatus.value = task.status || 'pendiente';
    if (taskProgress) taskProgress.value = String(clampPercent(task.progress));
    if (taskSubmit) taskSubmit.textContent = 'Guardar cambios';
    if (taskCancel) taskCancel.hidden = false;
    if (taskDelete) taskDelete.hidden = false;
    if (taskHint) taskHint.textContent = `Editando «${task.title || 'tarea'}». Puedes guardar los cambios o eliminar la tarea.`;
    renderGantt(adminGantt, adminTasks, { editable: true, onPick: loadTaskIntoForm });
    taskTitle?.focus();
  }

  function resetTaskForm() {
    editingTaskId = null;
    taskForm?.reset();
    if (taskSubmit) taskSubmit.textContent = 'Agregar tarea';
    if (taskCancel) taskCancel.hidden = true;
    if (taskDelete) taskDelete.hidden = true;
    if (taskHint) taskHint.textContent = TASK_HINT_DEFAULT;
    if (adminGantt && activeRequest) {
      renderGantt(adminGantt, adminTasks, { editable: true, onPick: loadTaskIntoForm });
    }
  }

  async function handleTaskSubmit(event) {
    event.preventDefault();
    if (!supabaseClient || !activeRequest) return;

    const title = String(taskTitle?.value || '').trim();
    const startDate = String(taskStart?.value || '');
    const endDate = String(taskEnd?.value || '');
    const status = String(taskStatus?.value || 'pendiente');
    const progress = status === 'completada' ? 100 : clampPercent(taskProgress?.value);

    if (title.length < 1 || title.length > 80) {
      setNotice('Escribe un nombre de tarea de 1 a 80 caracteres.', 'error');
      return;
    }
    if (!startDate || !endDate) {
      setNotice('Selecciona las fechas de inicio y de fin.', 'error');
      return;
    }
    if (endDate < startDate) {
      setNotice('La fecha de fin no puede ser anterior a la de inicio.', 'error');
      return;
    }

    const payload = {
      title,
      start_date: startDate,
      end_date: endDate,
      status,
      progress,
      updated_at: new Date().toISOString()
    };

    taskSubmit.disabled = true;
    setNotice(editingTaskId ? 'Guardando cambios…' : 'Agregando tarea…');

    const { error } = editingTaskId
      ? await supabaseClient.from('tasks').update(payload).eq('id', editingTaskId)
      : await supabaseClient.from('tasks').insert({
          ...payload,
          request_id: activeRequest.id,
          order_index: adminTasks.reduce((max, task) => Math.max(max, Number(task.order_index) || 0), -1) + 1
        });

    taskSubmit.disabled = false;

    if (error) {
      console.error('Task save failed:', error);
      setNotice('No se pudo guardar la tarea. Revisa la tabla tasks, sus columnas y permisos.', 'error');
      return;
    }

    setNotice(editingTaskId ? 'Tarea actualizada.' : 'Tarea agregada.', 'success');
    resetTaskForm();
    await loadAdminTasks();
    setNotice('');
  }

  async function handleTaskDelete() {
    if (!supabaseClient || !editingTaskId) return;
    const task = adminTasks.find((item) => item.id === editingTaskId);
    const label = task ? `«${task.title}»` : 'esta tarea';
    if (!window.confirm(`¿Eliminar ${label}? El cliente dejará de verla.`)) return;

    const { error } = await supabaseClient.from('tasks').delete().eq('id', editingTaskId);
    if (error) {
      console.error('Task delete failed:', error);
      setNotice('No se pudo eliminar la tarea. Revisa los permisos de DELETE en la tabla tasks.', 'error');
      return;
    }

    setNotice('Tarea eliminada.', 'success');
    resetTaskForm();
    await loadAdminTasks();
    setNotice('');
  }

  async function handleRequestStatusChange() {
    if (!supabaseClient || !activeRequest || !adminStatusSelect) return;
    const status = adminStatusSelect.value;

    const { error } = await supabaseClient
      .from('requests')
      .update({ status })
      .eq('id', activeRequest.id);

    if (error) {
      console.error('Request status update failed:', error);
      setNotice('No se pudo actualizar el estado. Revisa los permisos de UPDATE en la tabla requests.', 'error');
      return;
    }

    activeRequest.status = status;
    setNotice('Estado de la solicitud actualizado.', 'success');
  }

  /* ---------------- Arranque ---------------- */

  renderServiceOptions();
  currencySelect?.addEventListener('change', renderServiceOptions);

  tabLogin?.addEventListener('click', () => switchAuthTab('login'));
  tabSignup?.addEventListener('click', () => switchAuthTab('signup'));
  loginForm?.addEventListener('submit', handleLogin);
  signupForm?.addEventListener('submit', handleSignup);

  toggleSend?.addEventListener('click', () => toggleBlock('send'));
  toggleHistory?.addEventListener('click', () => toggleBlock('history'));
  document.getElementById('logout-button')?.addEventListener('click', handleLogout);
  document.getElementById('refresh-requests')?.addEventListener('click', loadRequests);
  document.getElementById('goto-history')?.addEventListener('click', () => {
    if (successPanel) successPanel.hidden = true;
    openHistoryBlock();
  });
  document.getElementById('back-to-list')?.addEventListener('click', loadRequests);
  requestForm?.addEventListener('submit', handleSubmitRequest);

  document.getElementById('admin-logout')?.addEventListener('click', handleLogout);
  document.getElementById('admin-refresh')?.addEventListener('click', loadAdminRequests);
  adminStatusSelect?.addEventListener('change', handleRequestStatusChange);
  taskForm?.addEventListener('submit', handleTaskSubmit);
  taskCancel?.addEventListener('click', resetTaskForm);
  taskDelete?.addEventListener('click', handleTaskDelete);

  if (!isConfigReady()) {
    if (configWarning) configWarning.hidden = false;
    if (loginSubmit) loginSubmit.disabled = true;
    if (signupSubmit) signupSubmit.disabled = true;
    if (submitButton) submitButton.disabled = true;
    if (taskSubmit) taskSubmit.disabled = true;
    showAuth();
    return;
  }

  supabaseClient = window.supabase.createClient(config.url, config.anonKey);

  session = readSession();
  if (session?.id) {
    // Refresca el rol guardado por si cambió en la base de datos.
    refreshRol().finally(() => routeSession());
  } else {
    showAuth();
  }
});
