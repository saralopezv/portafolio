document.addEventListener('DOMContentLoaded', () => {
  const config = window.SUPABASE_CONFIG;
  const configWarning = document.getElementById('config-warning');
  const notice = document.getElementById('account-notice');
  const authPanel = document.getElementById('auth-panel');
  const dashboard = document.getElementById('account-dashboard');

  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginSubmit = document.getElementById('login-submit');
  const signupSubmit = document.getElementById('signup-submit');

  const requestForm = document.getElementById('request-form');
  const submitButton = document.getElementById('submit-request');
  const successPanel = document.getElementById('request-success');
  const serviceOptions = document.getElementById('service-options');
  const currencySelect = document.getElementById('request-currency');
  const requestList = document.getElementById('request-list');
  const requestsEmpty = document.getElementById('requests-empty');
  const panelNew = document.getElementById('panel-new');
  const panelList = document.getElementById('panel-list');
  const tabNew = document.getElementById('dash-tab-new');
  const tabList = document.getElementById('dash-tab-list');

  const SESSION_KEY = 'fresi-session';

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

  function setNotice(message, type = 'info') {
    if (!notice) return;
    notice.textContent = message;
    notice.className = `account-notice is-${type}`;
    notice.hidden = !message;
  }

  function formatMoney(amount, currency) {
    return new Intl.NumberFormat(currency === 'COP' ? 'es-CO' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'COP' ? 0 : 2
    }).format(Number(amount) || 0);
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
    session = { id: user.id, full_name: user.full_name || '', email: user.email || '' };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    session = null;
    localStorage.removeItem(SESSION_KEY);
  }

  function showAuth() {
    if (authPanel) authPanel.hidden = false;
    if (dashboard) dashboard.hidden = true;
  }

  function showDashboard() {
    if (authPanel) authPanel.hidden = true;
    if (dashboard) dashboard.hidden = false;
    const greeting = document.getElementById('dashboard-greeting');
    const emailLine = document.getElementById('dashboard-email');
    if (greeting) greeting.textContent = `Hola, ${session?.full_name || 'de nuevo'}`;
    if (emailLine) emailLine.textContent = session?.email || '';
    switchDashboardTab('new');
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

  function switchDashboardTab(tab) {
    const showNew = tab === 'new';
    if (tabNew) {
      tabNew.classList.toggle('is-selected', showNew);
      tabNew.setAttribute('aria-selected', String(showNew));
    }
    if (tabList) {
      tabList.classList.toggle('is-selected', !showNew);
      tabList.setAttribute('aria-selected', String(!showNew));
    }
    if (panelNew) panelNew.hidden = !showNew;
    if (panelList) panelList.hidden = showNew;
    if (!showNew) loadRequests();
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
      .select('id, full_name, email, pass')
      .eq('email', email)
      .limit(1);

    loginSubmit.disabled = false;

    if (error) {
      console.error('Login select failed:', error);
      setNotice('No se pudo consultar la tabla users. Revisa la conexión, las columnas email/pass y los permisos de SELECT.', 'error');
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
    showDashboard();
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
    const { data: created, error: insertError } = await supabaseClient
      .from('users')
      .insert({
        full_name: fullName,
        email,
        phone: phone || null,
        pass: password
      })
      .select('id, full_name, email')
      .limit(1);

    signupSubmit.disabled = false;

    if (insertError) {
      console.error('Signup insert failed:', insertError);
      if (insertError.code === '23505') {
        setNotice('Ese correo ya tiene una cuenta. Inicia sesión en su lugar.', 'error');
      } else {
        setNotice('No se pudo crear la cuenta. Revisa que existan las columnas full_name, email, phone y pass en public.users.', 'error');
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
    showDashboard();
  }

  function handleLogout() {
    clearSession();
    switchAuthTab('login');
    showAuth();
    setNotice('Sesión cerrada.', 'success');
  }

  /* ---------------- Solicitudes ---------------- */

  async function handleSubmitRequest(event) {
    event.preventDefault();
    if (!supabaseClient || !session?.id) return;

    const description = String(document.getElementById('request-details')?.value || '').trim();
    const currency = currencySelect?.value || 'COP';
    const selectedServices = getSelectedServices();

    if (selectedServices.length === 0) {
      setNotice('Selecciona al menos un servicio.', 'error');
      return;
    }
    if (description.length < 10 || description.length > 2000) {
      setNotice('Describe tu idea en un texto de entre 10 y 2000 caracteres.', 'error');
      return;
    }

    const estimatedTotal = selectedServices.reduce(
      (sum, service) => sum + service.unit_price * service.quantity,
      0
    );

    submitButton.disabled = true;
    setNotice('Enviando tu solicitud…');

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
      setNotice('No se pudo enviar. Revisa la conexión, las columnas de public.requests y la política de INSERT.', 'error');
      return;
    }

    setNotice('');
    requestForm.reset();
    serviceOptions?.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
      checkbox.checked = false;
    });
    serviceOptions?.querySelectorAll('.service-quantity').forEach((input) => {
      input.hidden = true;
    });
    updateEstimate();
    if (successPanel) successPanel.hidden = false;
    loadRequests();
  }

  function renderRequests(rows) {
    if (!requestList) return;
    requestList.replaceChildren();

    const empty = Array.isArray(rows) && rows.length === 0;
    if (requestsEmpty) requestsEmpty.hidden = !empty;
    if (empty) return;

    const dateFormatter = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

    (rows || []).forEach((row) => {
      const item = document.createElement('article');
      item.className = 'request-history-item';

      const heading = document.createElement('div');
      heading.className = 'request-history-heading';
      const date = document.createElement('span');
      const createdAt = row.created_at ? new Date(row.created_at) : null;
      date.textContent = createdAt && !Number.isNaN(createdAt.getTime())
        ? dateFormatter.format(createdAt)
        : 'Sin fecha';
      const status = document.createElement('span');
      status.className = 'request-status';
      status.textContent = row.status || 'pendiente';
      heading.append(date, status);

      const description = document.createElement('p');
      description.textContent = row.description || '';

      const summary = document.createElement('strong');
      const services = Array.isArray(row.selected_services) ? row.selected_services : [];
      const names = services.map((service) => `${service.name} ×${service.quantity}`).join(' · ');
      summary.textContent = `${names || 'Servicios'} · ${formatMoney(row.estimated_total, row.currency || 'COP')}`;

      item.append(heading, description, summary);
      requestList.appendChild(item);
    });
  }

  async function loadRequests() {
    if (!supabaseClient || !session?.id) return;

    if (requestList) requestList.replaceChildren();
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

  /* ---------------- Arranque ---------------- */

  renderServiceOptions();
  currencySelect?.addEventListener('change', renderServiceOptions);

  tabLogin?.addEventListener('click', () => switchAuthTab('login'));
  tabSignup?.addEventListener('click', () => switchAuthTab('signup'));
  loginForm?.addEventListener('submit', handleLogin);
  signupForm?.addEventListener('submit', handleSignup);

  tabNew?.addEventListener('click', () => switchDashboardTab('new'));
  tabList?.addEventListener('click', () => switchDashboardTab('list'));
  document.getElementById('logout-button')?.addEventListener('click', handleLogout);
  document.getElementById('refresh-requests')?.addEventListener('click', loadRequests);
  document.getElementById('goto-history')?.addEventListener('click', () => {
    if (successPanel) successPanel.hidden = true;
    switchDashboardTab('list');
  });
  requestForm?.addEventListener('submit', handleSubmitRequest);

  if (!isConfigReady()) {
    if (configWarning) configWarning.hidden = false;
    if (loginSubmit) loginSubmit.disabled = true;
    if (signupSubmit) signupSubmit.disabled = true;
    if (submitButton) submitButton.disabled = true;
    showAuth();
    return;
  }

  supabaseClient = window.supabase.createClient(config.url, config.anonKey);

  session = readSession();
  if (session?.id) {
    showDashboard();
  } else {
    showAuth();
  }
});
