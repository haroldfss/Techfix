// Configuración de Firebase compatible con tu estructura
const firebaseConfig = {
  apiKey: "AIzaSyA2i85JZiLyEctgZ_0SqPD1plLqMzRd0sI",
  authDomain: "techfixapp-7ab17.firebaseapp.com",
  projectId: "techfixapp-7ab17",
  storageBucket: "techfixapp-7ab17.firebasestorage.app",
  messagingSenderId: "645933922075",
  appId: "1:645933922075:web:71284c1c43d1d2276985be",
  measurementId: "G-9F35YLNZ4Y"
};

// Inicializar Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();


// Aquí continúa tu código actual...
let dataState = {
    // AQUÍ AGREGAS LOS TICKETS PARA QUE APAREZCAN EN CUALQUIER CELULAR
    tickets: [
        { id: 'TK-1001', cliente: 'Banco de Bogotá', sede: 'Sede Principal Calle 72', sistema: 'CCTV IP Dahua', falla: 'Pérdida de Enlace Video', tecnico: 'Carlos Pérez', sla: '1', estado: 'Asignado', fecha: '2026-11-01', fechaCreacion: '2026-11-01T08:00', fechaCumplido: null, actividades: '', materiales: '', recomendaciones: '' },
        { id: 'TK-1002', cliente: 'Centro Comercial Andino', sede: 'Torre Administrativa Andino', sistema: 'Intrusión AX PRO', falla: 'Batería Baja Panel', tecnico: 'Oscar Muñoz', sla: '3', estado: 'Cumplido', fecha: '2026-11-05', fechaCreacion: '2026-11-05T09:30', fechaCumplido: '2026-11-06T14:15', actividades: 'Reemplazo de batería de respaldo.', materiales: '1x Batería', recomendaciones: '' },
        // Ticket de prueba precargado para el usuario 'juan'
        { id: 'TK-1003', cliente: 'Banco de Bogotá', sede: 'Sucursal Norte 170', sistema: 'Control de Acceso Biométrico', falla: 'Falla Lector Biométrico', tecnico: 'juan', sla: '1', estado: 'Asignado', fecha: '2026-11-12', fechaCreacion: '2026-11-12T10:00', fechaCumplido: null, actividades: '', materiales: '', recomendaciones: '' }
    ],
    // AQUÍ AGREGAS LOS USUARIOS UNIVERSALES
    clientes: [
        { name: "Banco de Bogotá", color: "#1E3A8A", logo: "https://cdn-icons-png.flaticon.com/512/2830/2830284.png" },
        { name: "Centro Comercial Andino", color: "#FF6B35", logo: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" }
    ],
    sedes: [
        { client: "Banco de Bogotá", sede: "Sede Principal Calle 72" },
        { client: "Banco de Bogotá", sede: "Sucursal Norte 170" },
        { client: "Centro Comercial Andino", sede: "Torre Administrativa Andino" },
        { client: "Centro Comercial Andino", sede: "Plazoleta de Comidas" }
    ],
    usuarios: [
        { name: "admin", pass: "admin", role: "Administrador", assignedClient: "TODOS", perms: ["Dashboard Gerencial", "Gestión de Tickets", "Nuevo Ticket", "Mapa Geolocalizado", "Ajustes & Parámetros"], lastLogin: "Nunca" },
        { name: "Meicon", pass: "123456", role: "Técnico", assignedClient: "Texmoda", perms: ["Gestión de Tickets"], lastLogin: "Nunca" },
        { name: "Fortox", pass: "123456", role: "Técnico", assignedClient: "Texmoda", perms: ["Gestión de Tickets"], lastLogin: "Nunca" },
        { name: "oscar.munoz", pass: "123456", role: "Operador", assignedClient: "Centro Comercial Andino", perms: ["Dashboard Gerencial", "Gestión de Tickets", "Nuevo Ticket", "Mapa Geolocalizado"], lastLogin: "Nunca" }
    ],
    sistemas: ["CCTV IP Dahua", "Intrusión AX PRO", "Control de Acceso Biométrico"],
    fallas: ["Pérdida de Enlace Video", "Batería Baja Panel", "Falla Lector Biométrico"],
    slaList: [
        { desc: "Crítico - Urgente", days: 1 },
        { desc: "Estándar Operativo", days: 3 }
    ]
};

let currentUser = null;
let activeClientContext = "";

const app = {
    charts: { ticketSede: null, fallasSedes: null, ticketSistemas: null, ticketTecnico: null, ticketTecSla: null, tendenciaSedes: null },
    map: null,
    getColombiaISO() {
        const now = new Date();
        const options = { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false };
        const formatter = new Intl.DateTimeFormat('sv-SE', options);
        return formatter.format(now).replace(' ', 'T');
    },
    esPerfilTecnico(u) {
        if (!u || !u.role) return false;
        const rolNorm = u.role.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return rolNorm === 'tecnico';
    },

    getUsuariosTecnicos(clientFilter) {
        let techs = (dataState.usuarios || []).filter(u => this.esPerfilTecnico(u));
        if (clientFilter && clientFilter !== 'TODOS' && clientFilter !== 'GLOBAL') {
            techs = techs.filter(u => u.assignedClient === clientFilter || u.assignedClient === 'TODOS');
        }
        return techs;
    },

    init() {
        this.loadStorage();
        this.renderAll();
      document.addEventListener('click', (e) => {
    const sb = document.getElementById('sidebar');
    const hamburgerBtn = document.querySelector('.fa-bars') || document.querySelector('.menu-toggle');
    if (window.innerWidth <= 900 && sb && sb.classList.contains('mobile-open')) {
        if (!sb.contains(e.target) && (!hamburgerBtn || !hamburgerBtn.contains(e.target))) {
            sb.classList.remove('mobile-open');
        }
    }
});
    },
    login(e) {
        e.preventDefault();
        const userIn = document.getElementById('login-user').value.trim();
        const passIn = document.getElementById('login-pass').value.trim();
        
        this.loadStorage();

        const found = dataState.usuarios.find(u => u.name.toLowerCase() === userIn.toLowerCase() && u.pass === passIn);
        if(found) {
            currentUser = found;
            currentUser.lastLogin = new Date().toISOString().replace('T', ' ').substring(0, 16);
            activeClientContext = (found.assignedClient && found.assignedClient !== "TODOS") ? found.assignedClient : "";
            
            this.saveStorage();
            this.updateSedeCheckboxes();
            this.loadDashboardTecnicos();
            document.getElementById('login-view').classList.remove('active');
            document.getElementById('app-view').classList.add('active');
            
            this.applyUserPrivileges();
            this.updateLocation();
            if(currentUser.perms.includes("Dashboard Gerencial") || currentUser.role === "Administrador") {
                this.navigateTo('dashboard');
            } else if(currentUser.perms.includes("Gestión de Tickets")) {
                this.navigateTo('tickets');
            } else if(currentUser.perms.includes("Nuevo Ticket")) {
                this.navigateTo('create-ticket');
            } else {
                this.navigateTo('map');
            }
        } else {
            alert("Usuario o contraseña incorrectos. Verifique sus credenciales.");
        }
    },
    logout() {
        currentUser = null;
        activeClientContext = "";
        document.getElementById('app-view').classList.remove('active');
        document.getElementById('login-view').classList.add('active');
    },
    applyUserPrivileges() {
        if(!currentUser) return;
        const allLinks = document.querySelectorAll('.sidebar .nav-links li');
        allLinks.forEach(li => {
            const text = li.innerText.trim();
            if(text.includes('Instalar')) return;
            if(currentUser.perms.includes(text) || currentUser.role === "Administrador") {
                li.style.display = 'flex';
            } else {
                li.style.display = 'none';
            }
        });

        const bottomNav = document.getElementById('mobile-bottom-nav');
        if(bottomNav) {
            bottomNav.querySelectorAll('button').forEach(btn => {
                const txt = btn.innerText.toLowerCase();
                if(txt.includes('dash') && !currentUser.perms.includes("Dashboard Gerencial") && currentUser.role !== "Administrador") {
                    btn.style.display = 'none';
                } else if(txt.includes('nuevo') && !currentUser.perms.includes("Nuevo Ticket") && currentUser.role !== "Administrador") {
                    btn.style.display = 'none';
                } else {
                    btn.style.display = 'flex';
                }
            });
        }

        document.getElementById('sidebar-user-role-badge').innerText = `${currentUser.role} (${currentUser.assignedClient})`;
        
        const gClientSelBox = document.getElementById('global-client-filter-box');
        const gClientSel = document.getElementById('global-client-filter');
        if(currentUser.assignedClient && currentUser.assignedClient !== "TODOS") {
            const clientObj = dataState.clientes.find(c => c.name === currentUser.assignedClient);
            if(clientObj) this.applyClientBranding(clientObj);
            
            if(gClientSelBox && currentUser.role !== "Administrador") {
                gClientSelBox.style.display = 'none';
            }
        } else {
            if(gClientSelBox) gClientSelBox.style.display = 'block';
            if(gClientSel) gClientSel.disabled = false;
        }

        const ticketClienteGroup = document.getElementById('ticket-cliente-group');
        if(ticketClienteGroup) {
            ticketClienteGroup.style.display = (currentUser.role === "Administrador" || currentUser.assignedClient === "TODOS") ? 'block' : 'none';
        }
    },
    applyClientBranding(clientObj) {
        const logoImg = document.getElementById('sidebar-client-logo');
        const brandTitle = document.getElementById('sidebar-title-brand');
        if(clientObj && clientObj.logo) {
            logoImg.src = clientObj.logo;
            logoImg.style.display = 'block';
            brandTitle.style.display = 'none';
        } else {
            if(logoImg) logoImg.style.display = 'none';
            if(brandTitle) brandTitle.style.display = 'block';
        }
        
        if(clientObj && clientObj.color) {
            document.documentElement.style.setProperty('--primary', clientObj.color);
            document.documentElement.style.setProperty('--secondary', clientObj.color);
        } else {
            document.documentElement.style.setProperty('--primary', '#0A192F');
            document.documentElement.style.setProperty('--secondary', '#1E3A8A');
        }
    },
    changeActiveClientContext() {
        const val = document.getElementById('global-client-filter').value;
        if(currentUser && currentUser.assignedClient !== "TODOS" && currentUser.role !== "Administrador") {
            activeClientContext = currentUser.assignedClient;
            return;
        }
        activeClientContext = val;
        const clientObj = dataState.clientes.find(c => c.name === val);
        this.applyClientBranding(clientObj);
        this.updateSedeCheckboxes();
        this.renderDashboard();
    },
    changeDashboardClient() {
        const clientVal = document.getElementById('dashboard-cliente').value;
        activeClientContext = (clientVal === 'TODOS') ? '' : clientVal;
        
        const clientObj = dataState.clientes.find(c => c.name === clientVal);
        if (clientObj) {
            this.applyClientBranding(clientObj);
        } else {
            // Restablecer branding por defecto si es TODOS
            document.documentElement.style.setProperty('--primary', '#0A192F');
            document.documentElement.style.setProperty('--secondary', '#1E3A8A');
            const logoImg = document.getElementById('sidebar-client-logo');
            const brandTitle = document.getElementById('sidebar-title-brand');
            if(logoImg) logoImg.style.display = 'none';
            if(brandTitle) brandTitle.style.display = 'block';
        }
        
        this.updateSedeCheckboxes();
        this.loadDashboardTecnicos();
        this.renderDashboard();
    },

    loadDashboardTecnicos() {
        const techFilter = document.getElementById('filt-tecnico');
        if (!techFilter) return;
        
        let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;
        let techs = dataState.usuarios.filter(u => u.role.toLowerCase().includes('técnico') || u.role.toLowerCase().includes('tecnico') || u.role.toLowerCase().includes('operador'));
        
        if (activeClient && activeClient !== "TODOS") {
            techs = techs.filter(u => u.assignedClient === activeClient || u.assignedClient === "TODOS");
        }
        
        techFilter.innerHTML = '<option value="">Técnico (Todos)</option>';
        techs.forEach(t => {
            techFilter.innerHTML += `<option value="${t.name}">${t.name} (${t.role})</option>`;
        });
    },
    updateSedeCheckboxes() {
        const container = document.getElementById('filt-sedes-container');
        if(!container) return;

        let targetSedes = dataState.sedes || [];
        let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;

        if(activeClient && activeClient !== "TODOS") {
            targetSedes = targetSedes.filter(s => s.client === activeClient);
        }

        if(targetSedes.length === 0) {
            container.innerHTML = '<span style="font-size:0.85rem; color:var(--text-muted); padding:4px;">No hay sedes disponibles para este cliente</span>';
            return;
        }

        let htmlContent = `
            <div style="margin-bottom:6px;">
                <input type="text" id="buscar-sede-dashboard" class="form-control" style="padding:0.45rem 0.65rem; font-size:0.85rem;" placeholder="Buscar sede..." oninput="app.filtrarSedesDashboard(this.value)">
            </div>
            <div style="display:flex; gap:6px; margin-bottom:8px;">
                <button type="button" class="btn btn-sm btn-outline" style="flex:1; border-color:var(--secondary); color:var(--secondary);" onclick="document.querySelectorAll('.sede-chk').forEach(cb => cb.checked = true); app.renderDashboard();">☑️ Todas</button>
                <button type="button" class="btn btn-sm btn-outline" style="flex:1; border-color:var(--danger); color:var(--danger);" onclick="app.desmarcarTodasSedes()">⬜ Desmarcar Todas</button>
            </div>
            <div id="lista-sedes-checkboxes">
        `;

        targetSedes.forEach(s => {
            htmlContent += `<label class="sede-chk-item" data-sede="${(s.sede || '').toLowerCase()}" style="display:block; margin-bottom:5px;"><input type="checkbox" value="${s.sede}" class="sede-chk" checked onchange="app.renderDashboard()"> ${s.sede}</label>`;
        });

        htmlContent += `</div>`;
        container.innerHTML = htmlContent;
    },

    filtrarSedesDashboard(texto) {
        const query = (texto || '').trim().toLowerCase();
        document.querySelectorAll('#lista-sedes-checkboxes .sede-chk-item').forEach(item => {
            const nombreSede = item.getAttribute('data-sede') || '';
            item.style.display = nombreSede.includes(query) ? 'block' : 'none';
        });
    },

    desmarcarTodasSedes() {
        document.querySelectorAll('.sede-chk').forEach(cb => {
            cb.checked = false;
        });
        this.renderDashboard();
    },
    toggleAnalysis(boxId, btn) {
        const box = document.getElementById(boxId);
        if(box.style.display === 'none') {
            box.style.display = 'block';
            btn.innerHTML = '<i class="fas fa-eye-slash"></i> Ocultar Análisis';
        } else {
            box.style.display = 'none';
            btn.innerHTML = '<i class="fas fa-eye"></i> Mostrar Análisis';
        }
    },
    toggleMobileMenu() {
    const sb = document.getElementById('sidebar');
    if(sb) sb.classList.toggle('mobile-open');
},

    closeMobileMenuOnClick() {
        if(window.innerWidth <= 900) {
            const sb = document.getElementById('sidebar');
            if(sb) sb.classList.remove('mobile-open');
        }
    },
       navigateTo(section) {
        const sections = ['dashboard', 'tickets', 'create-ticket', 'map', 'settings'];
        sections.forEach(s => {
            const el = document.getElementById(`view-${s}`);
            if(el) el.style.display = 'none';
        });

        const target = document.getElementById(`view-${section}`);
        if(target) target.style.display = 'block';

        document.querySelectorAll('.sidebar .nav-links li').forEach(li => li.classList.remove('active'));
        const menuLi = document.getElementById(`menu-${section.charAt(0).toUpperCase() + section.slice(1)}`);
        if(menuLi) menuLi.classList.add('active');

        document.querySelectorAll('.mobile-bottom-nav button').forEach(b => b.classList.remove('active'));
        const mobileBtn = document.getElementById(`mn-${section}`);
        if(mobileBtn) mobileBtn.classList.add('active');

        this.closeMobileMenuOnClick();

        // Retraso para garantizar que los canvas existan en pantalla antes de dibujar
        if(section === 'dashboard') {
            setTimeout(() => {
                this.updateSedeCheckboxes();
                this.loadDashboardTecnicos();
                this.renderDashboard();
            }, 150);
        }
        
        if(section === 'create-ticket') this.loadTicketSelectors();
        if(section === 'tickets') {
            this.loadGestionTicketsTecnicos();
            this.renderTicketsTable();
        }
        if(section === 'map') this.initMap();
    },
  switchTab(tab, btn) {
        document.querySelectorAll('.settings-tab-content').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.settings-tabs button').forEach(b => b.classList.remove('active-tab'));
        document.getElementById(`tab-${tab}`).style.display = 'block';
        btn.classList.add('active-tab');
    },
    openMobileModal() {
        this.closeMobileMenuOnClick();
    },

    // --- CRUD ---
 addClient(e) {
        e.preventDefault();
        const nameInput = document.getElementById('cliente-nombre');
        const colorInput = document.getElementById('cliente-color');
        const logoInput = document.getElementById('cliente-logo');

        const name = nameInput ? nameInput.value.trim() : '';
        const color = colorInput ? colorInput.value : '#1E3A8A';
        const logo = logoInput ? logoInput.value.trim() : '';

        if (!name) {
            alert("Por favor ingrese el nombre del cliente.");
            return;
        }

        if (!dataState.clientes) {
            dataState.clientes = [];
        }

        dataState.clientes.push({ name, color, logo });
        this.saveStorage();
        
        e.target.reset();
        this.renderAll();
        alert("¡Cliente y logotipo guardados con éxito!");
    },

    deleteClient(idx) {
        if (confirm("¿Estás seguro de eliminar este cliente?")) {
            dataState.clientes.splice(idx, 1);
            this.saveStorage();
            this.renderAll();
        }
    },

 renderAll() {
        // 1. Lista completa de selectores que deben recibir la lista de Clientes
        const selectsConfig = [
        { id: 'ticket-cliente', defaultText: 'Todos los Clientes (Vista Master)' },
        { id: 'dashboard-cliente', defaultText: 'Todos los Clientes (Vista Master)' },
        { id: 'sede-client', defaultText: 'Seleccione Cliente...' },
        { id: 'user-client', defaultText: 'Asignar Todos los Clientes (Master)' },
        { id: 'sistema-client', defaultText: '🌐 Todos los Clientes' },
        { id: 'falla-client', defaultText: '🌐 Todos los Clientes' },
        { id: 'sla-client', defaultText: '🌐 Todos los Clientes' },
        { id: 'purge-client-select', defaultText: '⚠️ TODOS LOS TICKETS' }
    ];

        selectsConfig.forEach(cfg => {
            const el = document.getElementById(cfg.id);
            if (el) {
                const currentVal = el.value;
                const defaultVal = (cfg.id.includes('purge') || cfg.id.includes('dashboard') || cfg.id.includes('ticket')) ? 'TODOS' : (cfg.id === 'sede-client' ? '' : 'GLOBAL');
                
                el.innerHTML = `<option value="${defaultVal}">${cfg.defaultText}</option>`;
                
                // Evitar duplicados con Set
                const unicosClientes = [...new Set(dataState.clientes.map(c => c.name))];
                unicosClientes.forEach(nombreCliente => {
                    el.innerHTML += `<option value="${nombreCliente}">${nombreCliente}</option>`;
                });
                
                if (currentVal) el.value = currentVal;
            }
        });

        // 2. Cargar sedes dinámicas en los filtros correspondientes
        this.loadDashboardSedes();
        if (typeof this.loadTicketSedes === 'function') this.loadTicketSedes();

        // 3. Renderizar Tablas del sistema
        const tCli = document.getElementById('table-clientes');
        if (tCli) {
            tCli.innerHTML = '';
            dataState.clientes.forEach((c, i) => {
                tCli.innerHTML += `<tr>
                    <td><strong>${c.name}</strong></td>
                    <td><div style="width:20px;height:20px;background:${c.color || '#1E3A8A'};border-radius:4px;"></div></td>
                    <td>${c.logo ? `<img src="${c.logo}" style="max-height:30px;max-width:80px;object-fit:contain;">` : 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="app.openEditModal('client', ${i})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.deleteClient(${i})">Del</button>
                    </td>
                </tr>`;
            });
        }

        const tSed = document.getElementById('table-sedes');
        if (tSed) {
            tSed.innerHTML = '';
            dataState.sedes.forEach((s, i) => {
                tSed.innerHTML += `<tr>
                    <td><strong>${s.sede}</strong></td>
                    <td>${s.client || 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="app.openEditModal('sede', ${i})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.deleteSede(${i})">Del</button>
                    </td>
                </tr>`;
            });
        }

        // Renderizar Tipos de Sistemas
        const tSis = document.getElementById('table-sistemas');
        if (tSis) {
            tSis.innerHTML = '';
            (dataState.sistemas || []).forEach((s, i) => {
                const sName = typeof s === 'object' ? (s.name || '') : s;
                const sClient = typeof s === 'object' ? (s.client || 'GLOBAL') : 'GLOBAL';
                tSis.innerHTML += `<tr>
                    <td><strong>${sName}</strong> <span style="font-size:0.75rem; color:var(--text-muted);">(${sClient})</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="app.openEditModal('sistema', ${i})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.deleteSistema(${i})">Del</button>
                    </td>
                </tr>`;
            });
        }

        // Poblar selector de Tipo de Sistema en Ajustes -> Tipos de Fallas
        const fallaSisSel = document.getElementById('falla-sistema');
        if (fallaSisSel) {
            const prevSis = fallaSisSel.value;
            fallaSisSel.innerHTML = '<option value="">Seleccione Tipo de Sistema...</option>';
            (dataState.sistemas || []).forEach(s => {
                const sName = typeof s === 'object' ? (s.name || '') : s;
                if (sName) {
                    fallaSisSel.innerHTML += `<option value="${sName}">${sName}</option>`;
                }
            });
            if (prevSis) fallaSisSel.value = prevSis;
        }

        // Poblar desplegable de Técnicos en Gestión de Tickets
        if (typeof this.loadGestionTicketsTecnicos === 'function') {
            this.loadGestionTicketsTecnicos();
        }

        // Renderizar Tipos de Fallas con su Sistema Asociado
        const tFal = document.getElementById('table-fallas');
        if (tFal) {
            tFal.innerHTML = '';
            (dataState.fallas || []).forEach((f, i) => {
                const fName = typeof f === 'object' ? (f.name || '') : f;
                const fSistema = typeof f === 'object' ? (f.sistema || 'Sin sistema asignado') : 'Sin sistema asignado';
                tFal.innerHTML += `<tr>
                    <td><strong>${fName}</strong></td>
                    <td><span class="badge" style="background:var(--secondary); color:#fff;">${fSistema}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="app.openEditModal('falla', ${i})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.deleteFalla(${i})">Del</button>
                    </td>
                </tr>`;
            });
        }

        // Renderizar Gestión SLA
        const tSla = document.getElementById('table-sla');
        if (tSla) {
            tSla.innerHTML = '';
            (dataState.slaList || []).forEach((sla, i) => {
                const slaDesc = typeof sla === 'object' ? (sla.desc || '') : sla;
                const slaDays = typeof sla === 'object' ? (sla.days || '') : '';
                tSla.innerHTML += `<tr>
                    <td><strong>${slaDesc}</strong></td>
                    <td>${slaDays} días</td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="app.openEditModal('sla', ${i})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.deleteSla(${i})">Del</button>
                    </td>
                </tr>`;
            });
        }

        const tUsu = document.getElementById('table-usuarios');
        if (tUsu) {
            tUsu.innerHTML = '';
            dataState.usuarios.forEach((u, i) => {
                tUsu.innerHTML += `<tr>
                    <td><strong>${u.name}</strong></td>
                    <td>${u.role}</td>
                    <td>${u.assignedClient || 'TODOS'}</td>
                    <td>${u.perms ? u.perms.join(', ') : 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="app.openEditModal('user', ${i})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.deleteUser(${i})" ${u.role==='Administrador'?'disabled':''}>Del</button>
                    </td>
                </tr>`;
            });
        }

        if (typeof this.renderDashboard === 'function') this.renderDashboard();
    },

    loadDashboardSedes() {
        const clientFilter = document.getElementById('dashboard-cliente');
        const sedeFilter = document.getElementById('dashboard-sede');
        if (!clientFilter || !sedeFilter) return;

        const selectedClient = clientFilter.value;
        sedeFilter.innerHTML = '<option value="TODOS">Todas las Sedes</option>';

        const sedesFiltradas = selectedClient === 'TODOS' 
            ? dataState.sedes 
            : dataState.sedes.filter(s => s.client === selectedClient);

        sedesFiltradas.forEach(s => {
            sedeFilter.innerHTML += `<option value="${s.sede}">${s.sede}</option>`;
        });
    },
  
    
   addSede(e) {
        e.preventDefault();
        const clientEl = document.getElementById('sede-client');
        const nameEl = document.getElementById('new-sede-name');
        
        const client = clientEl ? clientEl.value : '';
        const sede = nameEl ? nameEl.value.trim() : '';

        if (!client || !sede) {
            alert("Por favor seleccione un cliente y escriba el nombre de la sede.");
            return;
        }

        if (!dataState.sedes) {
            dataState.sedes = [];
        }

        dataState.sedes.push({ client, sede });
        this.saveStorage();
        e.target.reset();
        this.renderAll();
        alert("¡Sede guardada y asignada con éxito!");
    },

        deleteSede(idx) {
        if(confirm("¿Eliminar esta sede?")) {
            dataState.sedes.splice(idx, 1);
            this.saveStorage();
            this.renderAll();
            this.updateSedeCheckboxes();
        }
    },
    addUser(e) {
        e.preventDefault();
        const name = document.getElementById('new-user-name').value.trim();
        const pass = document.getElementById('new-user-pass').value.trim();
        const assignedClient = document.getElementById('user-client').value;
        const role = document.getElementById('new-role-name').value.trim();
        
        const perms = [];
        document.querySelectorAll('.perm-cb:checked').forEach(cb => perms.push(cb.value));

        if (!name || !pass || !role) {
            alert("Por favor complete todos los campos obligatorios del usuario.");
            return;
        }

        if (!dataState.usuarios) dataState.usuarios = [];

        dataState.usuarios.push({ name, pass, assignedClient, role, perms });
        this.saveStorage();
        e.target.reset();
        this.renderAll();
        alert("¡Usuario registrado con éxito!");
    },
    deleteUser(idx) {
        if(confirm("¿Desea eliminar este usuario?")) {
            dataState.usuarios.splice(idx, 1);
            this.saveStorage();
            this.renderAll();
        }
    },
    addSistema(e) {
        e.preventDefault();
        const clientEl = document.getElementById('sistema-client');
        const client = clientEl ? clientEl.value : 'GLOBAL';
        const name = document.getElementById('new-sistema-name').value;
        dataState.sistemas.push({ client, name });
        this.saveStorage(); e.target.reset(); this.renderAll();
    },
    
        deleteSistema(idx) {
        dataState.sistemas.splice(idx, 1);
        this.saveStorage();
        this.renderAll();
    },
    addFalla(e) {
        e.preventDefault();
        const sistemaEl = document.getElementById('falla-sistema');
        const clientEl = document.getElementById('falla-client');
        const nameEl = document.getElementById('new-falla-name');

        const sistema = sistemaEl ? sistemaEl.value.trim() : '';
        const client = clientEl ? clientEl.value : 'GLOBAL';
        const name = nameEl ? nameEl.value.trim() : '';

        if (!sistema || !name) {
            alert("Por favor seleccione un Tipo de Sistema e ingrese el nombre de la falla.");
            return;
        }

        dataState.fallas.push({ client, sistema, name });
        this.saveStorage();
        e.target.reset();
        this.renderAll();
    },
    deleteFalla(idx) {
        dataState.fallas.splice(idx, 1);
        this.saveStorage();
        this.renderAll();
    },
    addSla(e) {
        e.preventDefault();
        const client = document.getElementById('sla-client').value;
        const desc = document.getElementById('new-sla-desc').value;
        const days = document.getElementById('new-sla-days').value;
        dataState.slaList.push({ client, desc, days });
        this.saveStorage();
        e.target.reset();
        this.renderAll();
    },
    deleteSla(idx) {
        dataState.slaList.splice(idx, 1);
        this.saveStorage();
        this.renderAll();
    },

    // --- MODAL EDICIÓN ---
  
openEditModal(type, idx) {
    document.getElementById('edit-type').value = type;
    document.getElementById('edit-index').value = idx;
    const g2 = document.getElementById('edit-group-2');
    const g3 = document.getElementById('edit-group-3');
    const gPerms = document.getElementById('edit-group-perms');
    const gSis = document.getElementById('edit-group-sistema');
    
    if(g2) g2.style.display = 'block';
    if(g3) g3.style.display = 'none';
    if(gPerms) gPerms.style.display = 'none';
    if(gSis) gSis.style.display = 'none';

    if(type === 'client') {
        document.getElementById('modal-edit-title').innerText = "Editar Cliente, Logo y Color";
        document.getElementById('edit-label-1').innerText = "Nombre del Cliente";
        document.getElementById('edit-value-1').value = dataState.clientes[idx].name || '';
        document.getElementById('edit-label-2').innerText = "URL del Logotipo";
        document.getElementById('edit-value-2').value = dataState.clientes[idx].logo || '';
        if(g3) {
            g3.style.display = 'block';
            document.getElementById('edit-value-3').value = dataState.clientes[idx].color || '#1E3A8A';
        }
    } else if(type === 'sede') {
        document.getElementById('modal-edit-title').innerText = "Editar Sede";
        document.getElementById('edit-label-1').innerText = "Nombre de la Sede";
        document.getElementById('edit-value-1').value = dataState.sedes[idx].sede || '';
        if(g2) g2.style.display = 'none';
    } else if(type === 'user') {
        document.getElementById('modal-edit-title').innerText = "Editar Usuario y Privilegios";
        document.getElementById('edit-label-1').innerText = "Nombre de Usuario";
        document.getElementById('edit-value-1').value = dataState.usuarios[idx].name || '';
        document.getElementById('edit-label-2').innerText = "Contraseña";
        document.getElementById('edit-value-2').value = dataState.usuarios[idx].pass || '';
        if(gPerms) gPerms.style.display = 'block';
        const userPerms = dataState.usuarios[idx].perms || [];
        document.querySelectorAll('.edit-perm-cb').forEach(cb => cb.checked = userPerms.includes(cb.value));
    } else if(type === 'sistema') {
        document.getElementById('modal-edit-title').innerText = "Editar Sistema";
        document.getElementById('edit-label-1').innerText = "Nombre del Sistema";
        const sisItem = dataState.sistemas[idx];
        document.getElementById('edit-value-1').value = (typeof sisItem === 'object' && sisItem !== null) ? (sisItem.name || '') : (sisItem || '');
        if(g2) g2.style.display = 'none';
    } else if(type === 'falla') {
        document.getElementById('modal-edit-title').innerText = "Editar Falla y Sistema Asociado";
        document.getElementById('edit-label-1').innerText = "Descripción de la Falla";
        const falItem = dataState.fallas[idx];
        const currentFallaName = (typeof falItem === 'object' && falItem !== null) ? (falItem.name || '') : (falItem || '');
        const currentFallaSis = (typeof falItem === 'object' && falItem !== null) ? (falItem.sistema || '') : '';
        document.getElementById('edit-value-1').value = currentFallaName;
        if(g2) g2.style.display = 'none';
        if(gSis) {
            gSis.style.display = 'block';
            const selSis = document.getElementById('edit-value-sistema');
            selSis.innerHTML = '<option value="">Seleccione Tipo de Sistema...</option>';
            (dataState.sistemas || []).forEach(s => {
                const sName = typeof s === 'object' ? (s.name || '') : s;
                if (sName) {
                    selSis.innerHTML += `<option value="${sName}">${sName}</option>`;
                }
            });
            selSis.value = currentFallaSis;
        }
    } else if(type === 'sla') {
        document.getElementById('modal-edit-title').innerText = "Editar SLA";
        document.getElementById('edit-label-1').innerText = "Descripción SLA";
        document.getElementById('edit-value-1').value = dataState.slaList[idx].desc || '';
        document.getElementById('edit-label-2').innerText = "Días Meta";
        document.getElementById('edit-value-2').value = dataState.slaList[idx].days || '';
    }
    
    const modal = document.getElementById('modal-edit');
    if(modal) modal.style.display = 'flex';
},
saveEdit(e) {
    e.preventDefault();
    const type = document.getElementById('edit-type').value;
    const idx = parseInt(document.getElementById('edit-index').value);
    const v1 = document.getElementById('edit-value-1') ? document.getElementById('edit-value-1').value : '';
    const v2 = document.getElementById('edit-value-2') ? document.getElementById('edit-value-2').value : '';
    const v3 = document.getElementById('edit-value-3') ? document.getElementById('edit-value-3').value : '';

    if(type === 'client') { 
        dataState.clientes[idx].name = v1; 
        dataState.clientes[idx].logo = v2; 
        if(v3) dataState.clientes[idx].color = v3; 
    }
    else if(type === 'sede') { 
        dataState.sedes[idx].sede = v1; 
    }
    else if(type === 'user') { 
        dataState.usuarios[idx].name = v1; 
        dataState.usuarios[idx].pass = v2; 
        dataState.usuarios[idx].perms = Array.from(document.querySelectorAll('.edit-perm-cb:checked')).map(cb => cb.value);
    }
    else if(type === 'sistema') {
        if (typeof dataState.sistemas[idx] === 'object' && dataState.sistemas[idx] !== null) {
            dataState.sistemas[idx].name = v1;
        } else {
            dataState.sistemas[idx] = v1;
        }
    }
    else if(type === 'falla') {
        const vSis = document.getElementById('edit-value-sistema') ? document.getElementById('edit-value-sistema').value : '';
        if (typeof dataState.fallas[idx] === 'object' && dataState.fallas[idx] !== null) {
            dataState.fallas[idx].name = v1;
            dataState.fallas[idx].sistema = vSis;
        } else {
            dataState.fallas[idx] = { client: 'GLOBAL', sistema: vSis, name: v1 };
        }
    }
    else if(type === 'sla') { 
        dataState.slaList[idx].desc = v1; 
        dataState.slaList[idx].days = v2; 
    }

    this.saveStorage();
    document.getElementById('modal-edit').style.display = 'none';
    this.renderAll();
    alert("Cambios guardados con éxito.");
},
    

    // --- TICKETS ---
    loadTicketSelectors() {
        const clientEl = document.getElementById('ticket-cliente');
        let selectedClient = clientEl ? clientEl.value : 'TODOS';
        if (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") {
            selectedClient = currentUser.assignedClient;
        }

        // Cargar Sistemas filtrados
        const sisEl = document.getElementById('ticket-sistema');
        if(sisEl) {
            sisEl.innerHTML = '<option value="">Seleccione Sistema...</option>'; 
            dataState.sistemas.forEach(s => {
                const sName = typeof s === 'object' ? s.name : s;
                const sClient = typeof s === 'object' ? (s.client || 'GLOBAL') : 'GLOBAL';
                if(sClient === 'GLOBAL' || sClient === selectedClient || selectedClient === 'TODOS') {
                    sisEl.innerHTML += `<option value="${sName}">${sName}</option>`;
                }
            });
        }

        // Cargar Fallas filtradas según el Tipo de Sistema seleccionado
        this.loadFallasPorSistema();

        // Cargar SLAs filtrados
        const slaEl = document.getElementById('ticket-sla');
        if(slaEl) {
            slaEl.innerHTML = '<option value="">Seleccione SLA...</option>'; 
            dataState.slaList.forEach(sla => {
                const slaClient = sla.client || 'GLOBAL';
                if(slaClient === 'GLOBAL' || slaClient === selectedClient || selectedClient === 'TODOS') {
                    slaEl.innerHTML += `<option value="${sla.days}">${sla.desc} (${sla.days} Días)</option>`;
                }
            });
        }

        // Cargar SOLO usuarios con perfil Técnico en Nuevo Ticket
        const tecEl = document.getElementById('ticket-tecnico');
        if(tecEl) {
            tecEl.innerHTML = '<option value="">Seleccione Técnico...</option>';
            const techs = this.getUsuariosTecnicos(selectedClient);
            techs.forEach(t => {
                tecEl.innerHTML += `<option value="${t.name}">${t.name}</option>`;
            });
        }

        this.loadSedesForClient();
    },
    loadFallasPorSistema() {
        const sisEl = document.getElementById('ticket-sistema');
        const fallaEl = document.getElementById('ticket-falla');
        if (!fallaEl) return;

        const sistemaSeleccionado = sisEl ? sisEl.value.trim() : '';
        if (!sistemaSeleccionado) {
            fallaEl.innerHTML = '<option value="">Seleccione primero un Tipo de Sistema...</option>';
            return;
        }

        const fallasAsociadas = (dataState.fallas || []).filter(f => {
            if (typeof f === 'object' && f !== null) {
                return (f.sistema || '').trim().toLowerCase() === sistemaSeleccionado.toLowerCase();
            }
            return false;
        });

        if (fallasAsociadas.length === 0) {
            fallaEl.innerHTML = '<option value="">No hay fallas asociadas a este sistema</option>';
            return;
        }

        fallaEl.innerHTML = '<option value="">Seleccione Falla...</option>';
        fallasAsociadas.forEach(f => {
            fallaEl.innerHTML += `<option value="${f.name}">${f.name}</option>`;
        });
    },
    loadTicketDependentFields() {
        this.loadTicketSelectors();
    },
    loadSedesForClient() {
        const clientEl = document.getElementById('ticket-cliente');
        let client = clientEl ? clientEl.value : "";
        
        // Si el usuario no es admin y tiene un cliente asignado fijo, tomar ese
        if (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") {
            client = currentUser.assignedClient;
        }

        const sedeEl = document.getElementById('ticket-sede');
        if(!sedeEl) return;
        
        sedeEl.innerHTML = '<option value="">Seleccione Sede...</option>';
        
        const sedesFiltradas = (client && client !== "TODOS") 
            ? dataState.sedes.filter(s => s.client === client) 
            : dataState.sedes;

        if (sedesFiltradas.length === 0) {
            sedeEl.innerHTML = `<option value="">No hay sedes disponibles</option>`;
        } else {
            sedesFiltradas.forEach(s => {
                sedeEl.innerHTML += `<option value="${s.sede}">${s.sede}</option>`;
            });
        }
    },
    saveTicket(e) {
        e.preventDefault();
        try {
            // 1. Obtención segura del cliente activo
            let activeClient = "General";
            if (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") {
                activeClient = currentUser.assignedClient;
            } else {
                const clientEl = document.getElementById('ticket-cliente');
                if (clientEl && clientEl.value && clientEl.value !== "TODOS" && clientEl.value !== "GLOBAL") {
                    activeClient = clientEl.value;
                } else if (dataState.clientes && dataState.clientes.length > 0) {
                    activeClient = dataState.clientes[0].name;
                }
            }

            // 2. Captura de elementos del formulario con validación
            const sedeEl = document.getElementById('ticket-sede');
            const sistemaEl = document.getElementById('ticket-sistema');
            const fallaEl = document.getElementById('ticket-falla');
            const tecnicoEl = document.getElementById('ticket-tecnico');
            const slaEl = document.getElementById('ticket-sla');
            const descEl = document.getElementById('ticket-desc');

            if (!sedeEl || !sedeEl.value) {
                alert("Por favor seleccione una sede válida para el ticket.");
                return;
            }

            const nowIso = this.getColombiaISO();
            const todayStr = nowIso.substring(0, 10);
            
            // Limpieza del nombre del técnico (remueve sufijos como "(Técnico)")
            let rawTecnico = tecnicoEl ? tecnicoEl.value : '';
            let cleanTecnico = rawTecnico.includes('(') ? rawTecnico.split('(')[0].trim() : rawTecnico.trim();

            const ticket = {
                id: 'TK-' + Math.floor(Math.random() * 9000 + 1000),
                cliente: activeClient,
                sede: sedeEl.value,
                sistema: sistemaEl ? sistemaEl.value : '',
                falla: fallaEl ? fallaEl.value : '',
                tecnico: cleanTecnico,
                sla: slaEl ? slaEl.value : '1',
                desc: descEl ? descEl.value : '',
                estado: 'Asignado', 
                fecha: todayStr, 
                fechaCreacion: nowIso, 
                fechaCumplido: null,
                actividades: '', 
                materiales: '', 
                recomendaciones: ''
            };
            
            if (!dataState.tickets) dataState.tickets = [];
            dataState.tickets.push(ticket);
            
            // Sincronizar almacenamiento y nube
            this.saveStorage();
            
            alert(`¡Ticket ${ticket.id} creado y guardado exitosamente!`);
            
            if (e.target && typeof e.target.reset === 'function') {
                e.target.reset();
            }
            
            this.navigateTo('tickets');
        } catch (error) {
            console.error("Error crítico al guardar el ticket:", error);
            alert("Ocurrió un error al crear el ticket. Abre la consola del navegador (F12) para ver los detalles.");
        }
    },

   procesarFotosAux(ticket, callback) {
        const inputFiles = document.getElementById('cierre-fotos');
        ticket.fotos = ticket.fotos || []; // Mantiene las fotos previas

        if (inputFiles && inputFiles.files && inputFiles.files.length > 0) {
            let filesLoaded = 0;
            Array.from(inputFiles.files).forEach(file => {
                const reader = new FileReader();
                reader.onload = (uploadEvent) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const scale = 500 / img.width;
                        canvas.width = 500; 
                        canvas.height = img.height * scale;
                        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                        
                        ticket.fotos.push(canvas.toDataURL('image/jpeg', 0.5));
                        filesLoaded++;
                        if (filesLoaded === inputFiles.files.length) callback();
                    };
                    img.onerror = () => { 
                        filesLoaded++; 
                        if(filesLoaded === inputFiles.files.length) callback(); 
                    };
                    img.src = uploadEvent.target.result;
                };
                reader.readAsDataURL(file);
            });
        } else {
            callback();
        }
    },

   abrirCierre(id) {
        const ticket = dataState.tickets.find(t => t.id === id);
        if(!ticket) { alert("Ticket no encontrado."); return; }
        
        const modalId = document.getElementById('modal-ticket-id');
        if(modalId) modalId.innerText = id;
        
        const actInput = document.getElementById('cierre-actividades');
        const matInput = document.getElementById('cierre-materiales');
        const recInput = document.getElementById('cierre-recomendaciones');
        const firmaInput = document.getElementById('atencion-firma');
        const correoInput = document.getElementById('cierre-correo');
        const reqCotSelect = document.getElementById('atencion-requiere-cot');
        const fileInputPdf = document.getElementById('atencion-pdf-file');
        const fileInputFotos = document.getElementById('cierre-fotos');

        // LIMPIEZA OBLIGATORIA: Vaciar inputs de archivos para que no arrastren info previa
        if(fileInputPdf) fileInputPdf.value = '';
        if(fileInputFotos) fileInputFotos.value = '';

        // Si es la segunda intervención, aseguramos campos limpios para el nuevo reporte de campo
        if(ticket.estado === 'En Proceso (Ejecución)') {
            if(actInput) actInput.value = '';
            if(matInput) matInput.value = '';
            if(recInput) recInput.value = '';
        } else {
            if(actInput) actInput.value = ticket.actividades || '';
            if(matInput) matInput.value = ticket.materiales || '';
            if(recInput) recInput.value = ticket.recomendaciones || '';
        }

        if(firmaInput) firmaInput.value = ticket.firmaSatisfaccion || '';
        if(correoInput) correoInput.value = ticket.correoCliente || '';
        if(reqCotSelect) reqCotSelect.value = ticket.requiereCotizacion || 'No';

        const role = currentUser && currentUser.role ? currentUser.role.toLowerCase() : '';
        const isTecnico = role.includes('técnico') || role.includes('tecnico');
        const isOperadorAdmin = role.includes('operador') || role.includes('administrador') || role.includes('admin');

        const gReq = document.getElementById('group-req-cotizacion');
        const gPdf = document.getElementById('group-pdf-cotizacion');
        const gVal = document.getElementById('group-val-cotizacion');
        const gEjec = document.getElementById('group-ejecucion-tecnica');
        const gFirma = document.getElementById('group-firma-operador');
        const btnSubmit = document.getElementById('btn-submit-atencion');

        if(gVal) gVal.style.display = 'none';
        if(gPdf) gPdf.style.display = 'none';
        if(gFirma) gFirma.style.display = 'none';
        if(gReq) gReq.style.display = 'none';
        if(gEjec) gEjec.style.display = 'block';
        if(btnSubmit) btnSubmit.style.display = 'inline-flex';

        if(actInput) actInput.readOnly = false;
        if(matInput) matInput.readOnly = false;
        if(recInput) recInput.readOnly = false;

        // 1. Técnico registra primera intervención
        if(ticket.estado === 'Asignado' && isTecnico) {
            if(gReq) gReq.style.display = 'block';
            this.toggleCotizacionInputs();
            if(btnSubmit) btnSubmit.innerText = "Registrar Primera Intervención";
        } 
        // 2. Técnico sube la cotización PDF
        else if(ticket.estado === 'En Proceso (Cotización Pendiente)' && isTecnico) {
            if(gReq) gReq.style.display = 'block';
            if(gPdf) gPdf.style.display = 'block'; 
            if(btnSubmit) btnSubmit.innerText = "Subir y Enviar Cotización PDF";
            
            const infoPdf = document.getElementById('info-cotizacion-actual');
            if(infoPdf) {
                if(ticket.cotizacionObservacion && ticket.estadoCotizacion === 'No Aprobada') {
                    infoPdf.innerHTML = `<span style="color:#DC2626; font-weight:bold;">⚠️ Cotización rechazada (${ticket.rejectionCount || 1}ª vez):</span><br>${ticket.cotizacionObservacion}<br><span style="color:var(--text-muted); font-size:0.8rem;">Suba el PDF corregido.</span>`;
                } else if(ticket.cotizacionPdfName) {
                    infoPdf.innerText = `📄 Archivo actual: ${ticket.cotizacionPdfName}`;
                } else {
                    infoPdf.innerText = "";
                }
            }
        } 
      // 3. Operador valida la cotización
        else if((ticket.estado === 'En Proceso (Validación Cotización)' || (ticket.estado === 'En Proceso (Cotización Pendiente)' && ticket.cotizacionPdfData)) && isOperadorAdmin) {
            if(gReq) gReq.style.display = 'none';
            if(gVal) gVal.style.display = 'block';
            if(btnSubmit) btnSubmit.style.display = 'none'; 

            if(actInput) actInput.readOnly = true;
            if(matInput) matInput.readOnly = true;
            if(recInput) recInput.readOnly = true;

            const obsInput = document.getElementById('operator-cotizacion-obs');
            if(obsInput) {
                obsInput.value = ''; 
                obsInput.placeholder = ticket.cotizacionObservacion ? `Última nota: ${ticket.cotizacionObservacion}` : 'Ingrese observaciones de validación o rechazo...';
            }

            const btnCerrarRechazos = document.getElementById('btn-cerrar-por-rechazos');
            if(btnCerrarRechazos) {
                btnCerrarRechazos.style.display = ((ticket.rejectionCount || 0) >= 3) ? 'inline-block' : 'none';
            }

            let pdfArea = document.getElementById('operator-pdf-download-area');
            if(!pdfArea && gVal) {
                pdfArea = document.createElement('div');
                pdfArea.id = 'operator-pdf-download-area';
                pdfArea.style.marginBottom = '12px';
                gVal.prepend(pdfArea);
            }

            if(pdfArea) {
                if(ticket.cotizacionPdfData) {
                    pdfArea.innerHTML = `<a href="${ticket.cotizacionPdfData}" download="${ticket.cotizacionPdfName || 'cotizacion.pdf'}" class="btn btn-secondary btn-sm" target="_blank"><i class="fas fa-file-pdf"></i> Descargar / Ver ${ticket.cotizacionPdfName || 'Cotización'}</a>`;
                } else {
                    pdfArea.innerHTML = `<span style="color:var(--secondary);"><i class="fas fa-spinner fa-spin"></i> Recuperando archivo PDF desde la nube...</span>`;
                    this.obtenerPdfCotizacion(ticket.id, (pdfData, pdfName) => {
                        pdfArea.innerHTML = `<a href="${pdfData}" download="${pdfName || 'cotizacion.pdf'}" class="btn btn-secondary btn-sm" target="_blank"><i class="fas fa-file-pdf"></i> Descargar / Ver ${pdfName || 'Cotización'}</a>`;
                    });
                }
            }
        } // <--- ESTA LLAVE CIERRA CORRECTAMENTE EL BLOQUE DEL OPERADOR

        // 4. Técnico realiza segunda intervención tras aprobación de cotización
        else if(ticket.estado === 'En Proceso (Ejecución)' && isTecnico) {
            if(gReq) gReq.style.display = 'none';
            if(btnSubmit) {
                btnSubmit.style.display = 'inline-flex';
                btnSubmit.innerText = "Completar 2ª Intervención y Enviar a Firma";
            }
        } 
        
        // 5. Operador revisa actividades y firma a satisfacción
        else if(ticket.estado === 'En Proceso (Pendiente Firma)' && isOperadorAdmin) {
            if(gReq) gReq.style.display = 'none';
            if(gFirma) gFirma.style.display = 'block'; 
            if(btnSubmit) {
                btnSubmit.style.display = 'inline-flex';
                btnSubmit.innerText = "Aprobar Cierre y Firmar Ticket";
            }

            if(actInput) actInput.readOnly = true;
            if(matInput) matInput.readOnly = true;
            if(recInput) recInput.readOnly = true;
        }

        const modalCierre = document.getElementById('modal-cierre');
        if(modalCierre) modalCierre.style.display = 'flex';
    },

    submitAtencionTicket(e) {
        e.preventDefault();
        const modalId = document.getElementById('modal-ticket-id');
        const id = modalId ? modalId.innerText : '';
        const ticket = dataState.tickets.find(t => t.id === id);
        if(!ticket) return;

        const nowIso = this.getColombiaISO();
        const reqCotSelect = document.getElementById('atencion-requiere-cot');
        const reqCot = reqCotSelect ? reqCotSelect.value : 'No';
        ticket.requiereCotizacion = reqCot;
        
        const correoInput = document.getElementById('cierre-correo');
        if(correoInput) ticket.correoCliente = correoInput.value;

        const role = currentUser && currentUser.role ? currentUser.role.toLowerCase() : '';
        const isTecnico = role.includes('técnico') || role.includes('tecnico');
        const isOperadorAdmin = role.includes('operador') || role.includes('administrador') || role.includes('admin');

        // 1. Primera intervención del técnico
        if(ticket.estado === 'Asignado' && isTecnico) {
            ticket.fechaInicioAtencion = nowIso;
            const act = document.getElementById('cierre-actividades');
            const mat = document.getElementById('cierre-materiales');
            const rec = document.getElementById('cierre-recomendaciones');
            if(act) ticket.actividades = act.value;
            if(mat) ticket.materiales = mat.value;
            if(rec) ticket.recomendaciones = rec.value;

            this.procesarFotosAux(ticket, () => {
                if(reqCot === 'Sí') {
                    ticket.fechaSolicitudCotizacion = nowIso;
                    ticket.estado = 'En Proceso (Cotización Pendiente)';
                    this.saveStorage();
                    document.getElementById('modal-cierre').style.display = 'none';
                    this.renderTicketsTable();
                    alert("Primera intervención registrada. Ahora proceda a subir la cotización PDF.");
                } else {
                    ticket.estado = 'En Proceso (Pendiente Firma)';
                    this.saveStorage();
                    document.getElementById('modal-cierre').style.display = 'none';
                    this.renderTicketsTable();
                    alert("Primera intervención registrada (Sin cotización). Ticket enviado a aprobación del operador.");
                }
            });
            return;
        } 
       // 2. Subida de cotización PDF por el técnico
        else if (ticket.estado === 'En Proceso (Cotización Pendiente)' && isTecnico) {
            const fileInput = document.getElementById('atencion-pdf-file');

            if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
                alert("⚠️ Debes seleccionar un archivo PDF antes de enviar.");
                if (fileInput) fileInput.focus();
                return;
            }

            const archivoPdf = fileInput.files[0];
            const esPdf = archivoPdf.type === 'application/pdf' || archivoPdf.name.toLowerCase().endsWith('.pdf');
            if (!esPdf) {
                alert("⚠️ Solo se permiten archivos en formato PDF.");
                return;
            }

            const btnSubmit = document.getElementById('btn-submit-atencion');
            if (btnSubmit) {
                btnSubmit.disabled = true;
                btnSubmit.innerText = "Subiendo PDF...";
            }

            this.subirCotizacionPdf(ticket, archivoPdf, (ok, mensajeError) => {
                if (btnSubmit) {
                    btnSubmit.disabled = false;
                    btnSubmit.innerText = "Subir y Enviar Cotización PDF";
                }
                if (!ok) {
                    alert("❌ No se pudo guardar la cotización: " + (mensajeError || "Error desconocido"));
                    return;
                }
                const modal = document.getElementById('modal-cierre');
                if (modal) modal.style.display = 'none';
                this.renderTicketsTable();
                alert("✅ ¡Cotización PDF cargada con éxito y enviada a validación del operador!");
            });
            return;
        }
        
        // 3. Segunda gestión del técnico tras aprobación de cotización
        else if(ticket.estado === 'En Proceso (Ejecución)' && isTecnico) {
            const act = document.getElementById('cierre-actividades');
            const mat = document.getElementById('cierre-materiales');
            const rec = document.getElementById('cierre-recomendaciones');
            if(act) ticket.actividades = act.value;
            if(mat) ticket.materiales = mat.value;
            if(rec) ticket.recomendaciones = rec.value;
            ticket.fechaFinEjecucion = nowIso;
            
            this.procesarFotosAux(ticket, () => {
                ticket.estado = 'En Proceso (Pendiente Firma)';
                this.saveStorage();
                document.getElementById('modal-cierre').style.display = 'none';
                this.renderTicketsTable();
                alert("Segunda intervención completada y enviada al operador para su firma y cierre a satisfacción.");
            });
            return;
        }
        // 4. Aprobación de cierre y firma por el operador
        else if(ticket.estado === 'En Proceso (Pendiente Firma)' && isOperadorAdmin) {
            const firmaInput = document.getElementById('atencion-firma');
            const firma = firmaInput ? firmaInput.value.trim() : '';
            if(!firma) { alert("Debe ingresar la firma o nombre de quien recibe a satisfacción."); return; }
            ticket.firmaSatisfaccion = firma;
            
            this.procesarFotosAux(ticket, () => {
                ticket.estado = 'Cumplido';
                ticket.fechaCumplido = nowIso;
                
                this.saveStorage();
                document.getElementById('modal-cierre').style.display = 'none';
                this.downloadSingleTicketPDF(ticket.id);
                alert("¡Ticket aprobado, firmado y cumplido con éxito!");
                this.renderTicketsTable();
            });
            return;
        }
    },

    validarCotizacion(decision) {
        const id = document.getElementById('modal-ticket-id').innerText;
        const ticket = dataState.tickets.find(t => t.id === id);
        if(!ticket) return;

        const obsInput = document.getElementById('operator-cotizacion-obs');
        const obs = obsInput ? obsInput.value.trim() : '';

        if(decision === 'No Aprobada' && !obs) {
            alert("Por favor ingrese una observación indicando el motivo del rechazo de la cotización.");
            if(obsInput) obsInput.focus();
            return;
        }

        const nowIso = this.getColombiaISO();
        ticket.fechaAprobacionCotizacion = nowIso;
        ticket.estadoCotizacion = decision;
        
        // Guardar la observación actual de forma limpia
        if(obs) {
            ticket.cotizacionObservacion = obs;
        }

        if(decision === 'Aprobada') {
            ticket.estado = 'En Proceso (Ejecución)';
            alert("Cotización APROBADA. El ticket pasa a fase de ejecución (2ª intervención) para el técnico.");
        } else {
            ticket.rejectionCount = (ticket.rejectionCount || 0) + 1;
            ticket.estado = 'En Proceso (Cotización Pendiente)';
            
            if(ticket.rejectionCount >= 3) {
                alert(`Cotización RECHAZADA por 3ª vez. El operador ahora cuenta con la opción habilitada para cerrar el ticket definitivamente con su observación.`);
            } else {
                alert(`Cotización NO APROBADA (Rechazo #${ticket.rejectionCount}). Devuelta al técnico con la observación registrada.`);
            }
        }

        this.saveStorage();
        document.getElementById('modal-cierre').style.display = 'none';
        this.renderTicketsTable();
    },

    
    cerrarTicketPorRechazos() {
        const id = document.getElementById('modal-ticket-id').innerText;
        const ticket = dataState.tickets.find(t => t.id === id);
        if(!ticket) return;

        const obsInput = document.getElementById('operator-cotizacion-obs');
        const obs = obsInput ? obsInput.value.trim() : '';

        if(!obs) {
            alert("Debe ingresar una observación final para cerrar el ticket por acumulación de rechazos.");
            if(obsInput) obsInput.focus();
            return;
        }

        const nowIso = this.getColombiaISO();
        ticket.estado = 'Cumplido';
        ticket.fechaCumplido = nowIso;
        ticket.cotizacionObservacion = obs;
        ticket.firmaSatisfaccion = 'Cierre Administrativo por 3 Rechazos de Cotización (Operador)';

        this.saveStorage();
        document.getElementById('modal-cierre').style.display = 'none';
        this.downloadSingleTicketPDF(ticket.id);
        alert("¡Ticket cerrado exitosamente por acumulación de 3 rechazos de cotización!");
        this.renderTicketsTable();
    },


    toggleCotizacionInputs() {
        const val = document.getElementById('atencion-requiere-cot').value;
        const gPdf = document.getElementById('group-pdf-cotizacion');
        if(val === 'Sí') {
            gPdf.style.display = 'block';
        } else {
            gPdf.style.display = 'none';
        }
    },

submitCierre(e) {
        e.preventDefault();
        const id = document.getElementById('modal-ticket-id').innerText;
        const ticket = dataState.tickets.find(t => t.id === id);
        const correo = document.getElementById('cierre-correo').value;
        const inputFiles = document.getElementById('cierre-fotos');
        
        if (!ticket || ticket.estado === 'Cumplido') { alert("Ticket inválido o ya cerrado."); return; }

        ticket.estado = 'Cumplido';
        ticket.fechaCumplido = this.getColombiaISO();
        ticket.actividades = document.getElementById('cierre-actividades').value;
        ticket.materiales = document.getElementById('cierre-materiales').value;
        ticket.recomendaciones = document.getElementById('cierre-recomendaciones').value;
        ticket.fotos = [];

        if (inputFiles && inputFiles.files.length > 0) {
            let filesLoaded = 0;
            Array.from(inputFiles.files).forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const scale = 500 / img.width;
                        canvas.width = 500; canvas.height = img.height * scale;
                        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                        ticket.fotos.push(canvas.toDataURL('image/jpeg', 0.5));
                        filesLoaded++;
                        if (filesLoaded === inputFiles.files.length) this.finalizarCierreProceso(ticket, correo);
                    };
                    img.onerror = () => { filesLoaded++; if(filesLoaded === inputFiles.files.length) this.finalizarCierreProceso(ticket, correo); };
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);
            });
        } else {
            this.finalizarCierreProceso(ticket, correo);
        }
    },
   
    finalizarCierreProceso(ticket, correoCliente) {
        this.saveStorage();
        const modal = document.getElementById('modal-cierre');
        if(modal) modal.style.display = 'none';
        
        this.downloadSingleTicketPDF(ticket.id);
        
        const asunto = encodeURIComponent(`Informe de Cumplimiento - Ticket ${ticket.id}`);
        const cuerpo = encodeURIComponent(`Hola,\n\nSe ha completado satisfactoriamente el servicio del ticket ${ticket.id} (${ticket.sede}).\n\n- Actividades: ${ticket.actividades}\n- Materiales: ${ticket.materiales}\n\nPor favor adjunte el archivo PDF descargado.\n\nAtentamente,\nSoporte Técnico ServiTrack`);
        
        window.location.href = `mailto:${correoCliente}?subject=${asunto}&body=${cuerpo}`;
        alert(`¡Ticket ${ticket.id} cerrado con éxito! Informe generado con fotos y correo preparado.`);
        this.renderTicketsTable();
    },
    calcularDiferenciaHorasDias(startStr, endStr) {
        if(!startStr || !endStr) return null;
        const diffMs = new Date(endStr) - new Date(startStr);
        if(diffMs < 0) return '0h';
        const diffHrs = (diffMs / (1000 * 60 * 60)).toFixed(1);
        const diffDays = (diffHrs / 24).toFixed(1);
        return diffDays >= 1 ? `${diffDays} días (${diffHrs}h)` : `${diffHrs} horas`;
    },

    calcularTiemposDetallados(t) {
        let html = `<strong>Creación:</strong> ${t.fechaCreacion || t.fecha || 'N/A'}`;
        
        if(t.fechaInicioAtencion) {
            const dur = this.calcularDiferenciaHorasDias(t.fechaCreacion || t.fecha, t.fechaInicioAtencion);
            html += `<br>🛠️ 1ª Atención: ${t.fechaInicioAtencion} <span style="color:var(--accent);">(${dur})</span>`;
        }
        if(t.fechaSubidaCotizacion) {
            const dur = this.calcularDiferenciaHorasDias(t.fechaInicioAtencion || t.fechaCreacion, t.fechaSubidaCotizacion);
            html += `<br>📄 Subida Cotiz: ${t.fechaSubidaCotizacion} <span style="color:var(--accent);">(${dur})</span>`;
        }
        if(t.fechaAprobacionCotizacion) {
            const dur = this.calcularDiferenciaHorasDias(t.fechaSubidaCotizacion, t.fechaAprobacionCotizacion);
            html += `<br>✅ Validación Cotiz (${t.estadoCotizacion || 'N/A'}): ${t.fechaAprobacionCotizacion} <span style="color:var(--accent);">(${dur})</span>`;
        }
        if(t.fechaFinEjecucion) {
            const dur = this.calcularDiferenciaHorasDias(t.fechaAprobacionCotizacion || t.fechaSubidaCotizacion, t.fechaFinEjecucion);
            html += `<br>⚙️ 2ª Intervención: ${t.fechaFinEjecucion} <span style="color:var(--accent);">(${dur})</span>`;
        }
        if(t.fechaCumplido) {
            const dur = this.calcularDiferenciaHorasDias(t.fechaCreacion || t.fecha, t.fechaCumplido);
            html += `<br>🏁 Cierre a Satisfacción: ${t.fechaCumplido} <span style="color:var(--success);">(${dur} totales)</span>`;
        }
        if(t.cotizacionObservacion) {
            html += `<br>💬 Obs. Operador: <span style="color:var(--danger);">${t.cotizacionObservacion}</span>`;
        }
        return html;
    },
   loadGestionTicketsTecnicos() {
        const selTec = document.getElementById('export-tecnico');
        if (!selTec || selTec.tagName !== 'SELECT') return;

        const valorActual = selTec.value;
        const role = currentUser && currentUser.role ? currentUser.role.toLowerCase() : '';
        const isTecnico = this.esPerfilTecnico(currentUser);

        if (isTecnico && currentUser) {
            selTec.innerHTML = `<option value="${currentUser.name}">${currentUser.name}</option>`;
            selTec.value = currentUser.name;
            selTec.disabled = true;
            return;
        }

        selTec.disabled = false;
        let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;
        const tecnicos = this.getUsuariosTecnicos(activeClient);

        selTec.innerHTML = '<option value="">Todos los Técnicos</option>';
        tecnicos.forEach(t => {
            selTec.innerHTML += `<option value="${t.name}">${t.name}</option>`;
        });

        if (valorActual && tecnicos.some(t => t.name === valorActual)) {
            selTec.value = valorActual;
        }
    },

   renderTicketsTable() {
        const tbody = document.getElementById('tickets-tbody');
        if(!tbody) return;
        
        let filteredTickets = dataState.tickets || [];
        
        // Determinar rol del usuario actual
        const role = currentUser && currentUser.role ? currentUser.role.toLowerCase() : '';
        const isTecnico = this.esPerfilTecnico(currentUser);
        const isOperador = role.includes('operador');
        
        if (isTecnico && currentUser) {
            // El técnico visualiza todos los tickets asignados a su nombre exacto
            filteredTickets = filteredTickets.filter(t => t.tecnico && t.tecnico.toLowerCase() === currentUser.name.toLowerCase());
        } else if (isOperador && currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") {
            // El operador ve los tickets de su cliente asignado
            filteredTickets = filteredTickets.filter(t => t.cliente === currentUser.assignedClient);
        } else {
            // Administradores o vistas globales: aplicar contexto activo si existe
            let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;
            if(activeClient && activeClient !== "TODOS") {
                filteredTickets = filteredTickets.filter(t => t.cliente === activeClient);
            }
        }

        // Aplicar filtro del menú desplegable de Técnico en Gestión de Tickets (visible para Operador y Administrador)
        const filtroTecEl = document.getElementById('export-tecnico');
        const filtroTecVal = filtroTecEl ? filtroTecEl.value.trim().toLowerCase() : '';
        if (filtroTecVal && !isTecnico) {
            filteredTickets = filteredTickets.filter(t => (t.tecnico || '').trim().toLowerCase() === filtroTecVal);
        }

        if(filteredTickets.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted);">No hay tickets asignados o disponibles para mostrar.</td></tr>`;
            return;
        }

        tbody.innerHTML = '';
        filteredTickets.forEach(t => {
            let bg = '#64748B'; // Gris por defecto
            if(t.estado === 'Asignado') bg = '#1E3A8A'; // Azul Oscuro
            else if(t.estado === 'En Proceso (Cotización Pendiente)') bg = '#D97706'; // Naranja Oscuro
            else if(t.estado === 'En Proceso (Validación Cotización)') bg = '#B45309'; // Ámbar / Café Claro
            else if(t.estado === 'En Proceso (Ejecución)') bg = '#7C3AED'; // Morado Técnico
            else if(t.estado === 'En Proceso (Pendiente Firma)') bg = '#2563EB'; // Azul Brillante
            else if(t.estado === 'Cumplido') bg = '#10B981'; // Verde Éxito

            const tiemposHtml = this.calcularTiemposDetallados(t);

            // 1. Declarar permisos y deleteBtn ANTES de usar ${deleteBtn}
            const canDelete = Boolean(
                currentUser && (
                    currentUser.role === "Administrador" ||
                    (Array.isArray(currentUser.perms) && currentUser.perms.includes("Borrar Datos"))
                )
            );
            const deleteBtn = canDelete
                ? `<button class="btn btn-danger btn-sm" onclick="app.deleteTicket('${t.id}')" title="Eliminar Ticket"><i class="fas fa-trash"></i></button>`
                : '';

            // 2. Ahora sí usar ${deleteBtn} de forma segura
            const atenderBtn = t.estado === 'Cumplido'
                ? `<div style="display:flex; gap:4px; flex-wrap:wrap;"><button class="btn btn-outline btn-sm" disabled style="opacity:0.6;">Cumplido</button><button class="btn btn-secondary btn-sm" onclick="app.downloadSingleTicketPDF('${t.id}')" title="Descargar Informe PDF"><i class="fas fa-file-pdf"></i> Descargar PDF</button>${deleteBtn}</div>`
                : `<div style="display:flex; gap:4px; flex-wrap:wrap;"><button class="btn btn-primary btn-sm" onclick="app.abrirCierre('${t.id}')">Gestionar</button>${deleteBtn}</div>`;

            tbody.innerHTML += `<tr>
                <td><strong>${t.id}</strong></td>
                <td>${t.cliente}</td><td>${t.sede}</td><td>${t.sistema}</td><td>${t.falla}</td>
                <td>${t.tecnico}</td>
                <td><span style="font-size:0.8rem; color:var(--text-muted);">${tiemposHtml}</span></td>
                <td><span class="badge" style="background:${bg}; color:#fff; padding:5px 10px; border-radius:6px; font-weight:600;">${t.estado}</span></td>
                <td>${atenderBtn}</td>
            </tr>`;
        });
    },

   downloadSingleTicketPDF(id) {
        const t = dataState.tickets.find(item => item.id === id);
        if(!t) { alert("Ticket no encontrado."); return; }
        const clientObj = dataState.clientes.find(c => c.name === t.cliente) || {};
        
        let fotosHtml = '';
        if (t.fotos && t.fotos.length > 0) {
            fotosHtml = '<h3>5. Evidencia Fotográfica</h3><div style="display:flex; flex-wrap:wrap; gap:15px; margin-top: 10px;">';
            t.fotos.forEach((f, idx) => {
                fotosHtml += `<div style="border:1px solid #CBD5E1; padding:8px; border-radius:6px; background:#fff;"><img src="${f}" style="max-height:220px; max-width:280px; object-fit:contain; display:block;" /><p style="font-size:12px; font-weight:bold; text-align:center; margin:8px 0 0 0; color:#1E3A8A;">Foto #${idx + 1}</p></div>`;
            });
            fotosHtml += '</div>';
        }

        const htmlContent = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Informe Ticket ${t.id}</title><style>body { font-family: Arial, sans-serif; padding: 30px; color: #1E293B; } .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1E3A8A; padding-bottom: 15px; margin-bottom: 20px; } .logo { max-height: 55px; max-width: 180px; object-fit: contain; } h1 { font-size: 22px; color: #1E3A8A; margin: 0; } .info-box { background: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 8px; margin-bottom: 15px; } .info-box h3 { margin-top: 0; color: #0A192F; font-size: 16px; border-bottom: 1px solid #CBD5E1; padding-bottom: 6px; } p { margin: 8px 0; font-size: 14px; } .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 10px; }</style></head><body><div class="header"><div><h1>CERTIFICADO DE CUMPLIMIENTO Y TRAZABILIDAD</h1><p style="margin-top:4px;">Plataforma ServiTrack PWA</p></div><div>${clientObj.logo ? `<img src="${clientObj.logo}" class="logo" alt="Logo Cliente">` : `<strong>${t.cliente}</strong>`}</div></div><div class="info-box"><h3>1. Información General</h3><p><strong>ID del Ticket:</strong> ${t.id}</p><p><strong>Cliente / Empresa:</strong> ${t.cliente}</p><p><strong>Sede Operativa:</strong> ${t.sede}</p><p><strong>Sistema Afectado:</strong> ${t.sistema}</p><p><strong>Tipo de Falla:</strong> ${t.falla}</p><p><strong>Observaciones de Creación:</strong> ${t.desc || 'Sin observaciones registradas'}</p></div><div class="info-box"><h3>2. Control de Tiempos y Trazabilidad por Fase</h3><p><strong>Técnico Asignado:</strong> ${t.tecnico}</p><p><strong>Estado Final:</strong> <span style="color: #10B981; font-weight: bold;">${t.estado}</span></p><p><strong>SLA Pactado:</strong> ${t.sla} Días</p><p><strong>1. Tiempo de Creación:</strong> ${t.fechaCreacion || t.fecha || 'N/A'}</p><p><strong>2. Tiempo de Primera Atención:</strong> ${t.fechaInicioAtencion || 'N/A'}</p><p><strong>3. Tiempo de Subida de Cotización:</strong> ${t.fechaSubidaCotizacion || 'N/A'} (${t.cotizacionPdfName || 'Ninguno'})</p><p><strong>4. Tiempo de Validación Cotización:</strong> ${t.fechaAprobacionCotizacion || 'N/A'} - Estado: ${t.estadoCotizacion || 'N/A'}</p><p><strong>5. Tiempo de Segunda Intervención (Ejecución):</strong> ${t.fechaFinEjecucion || 'N/A'}</p><p><strong>6. Tiempo de Cierre a Satisfacción:</strong> ${t.fechaCumplido || 'N/A'}</p>${t.rejectionCount ? `<p><strong>Cantidad de Rechazos de Cotización:</strong> ${t.rejectionCount}</p>` : ''}${t.cotizacionObservacion ? `<p><strong>Observación / Motivo de Rechazo o Cierre:</strong> <span style="color:red;">${t.cotizacionObservacion}</span></p>` : ''}</div><div class="info-box"><h3>3. Detalle de Atención en Campo</h3><p><strong>Actividades Realizadas:</strong><br>${t.actividades || 'Sin registro'}</p><p style="margin-top: 12px;"><strong>Repuestos y Materiales:</strong><br>${t.materiales || 'Ninguno'}</p><p style="margin-top: 12px;"><strong>Recomendaciones para el Cliente:</strong><br>${t.recomendaciones || 'Ninguna'}</p></div><div class="info-box"><h3>4. Validación y Firma a Satisfacción</h3><p><strong>Recibido a Satisfacción por:</strong> ${t.firmaSatisfaccion || 'Pendiente'}</p></div>${fotosHtml ? `<div class="info-box">${fotosHtml}</div>` : ''}<div class="footer"><p>Documento generado electrónicamente por ServiTrack PWA - Control Multi-Cliente</p></div></body></html>`;
        
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url;
        
        // Formato exacto de nombre: Cliente_Sede_IDTicket.html
        const clienteClean = (t.cliente || 'Cliente').replace(/[^a-zA-Z0-9]/g, '_');
        const sedeClean = (t.sede || 'Sede').replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `Informe_${clienteClean}_${sedeClean}_${t.id}.html`; 
        a.click();
        URL.revokeObjectURL(url);
    },
    // --- DASHBOARD ---
    renderDashboard() {
        let filtered = dataState.tickets;
        let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;
        if(activeClient) filtered = filtered.filter(t => t.cliente === activeClient);

        const selectedSedes = Array.from(document.querySelectorAll('.sede-chk:checked')).map(cb => cb.value);
        const fTec = document.getElementById('filt-tecnico').value;
        const fEstado = document.getElementById('filt-estado').value;
        const fFechaInicio = document.getElementById('filt-fecha-inicio').value;
        const fFechaFin = document.getElementById('filt-fecha-fin').value;

        if(selectedSedes.length > 0) filtered = filtered.filter(t => selectedSedes.includes(t.sede));
        else filtered = [];

        if(fTec) filtered = filtered.filter(t => t.tecnico === fTec);
        if(fEstado) filtered = filtered.filter(t => t.estado === fEstado);
        if(fFechaInicio) filtered = filtered.filter(t => (t.fechaCreacion ? t.fechaCreacion.substring(0, 10) : t.fecha) >= fFechaInicio);
        if(fFechaFin) filtered = filtered.filter(t => (t.fechaCreacion ? t.fechaCreacion.substring(0, 10) : t.fecha) <= fFechaFin);

        const creados = filtered.length;
        const asignados = filtered.filter(t => t.estado === 'Asignado').length;
        const proceso = filtered.filter(t => t.estado === 'En Proceso').length;
        const retrasados = filtered.filter(t => t.estado === 'Retrasado').length;
        const cumplidos = filtered.filter(t => t.estado === 'Cumplido').length;

        document.getElementById('kpi-creados').innerText = creados;
        document.getElementById('kpi-asignados').innerText = asignados;
        document.getElementById('kpi-proceso').innerText = proceso;
        document.getElementById('kpi-retrasados').innerText = retrasados;
        document.getElementById('kpi-cumplidos').innerText = cumplidos;
        document.getElementById('kpi-tiempo').innerText = cumplidos > 0 ? "14.2h" : "0h";

        this.buildIndicators(filtered, selectedSedes);
    },
    buildIndicators(filtered, selectedSedes) {
        let clientSedes = dataState.sedes;
        let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;
        if(activeClient) clientSedes = dataState.sedes.filter(s => s.client === activeClient);
        
        const sedesList = (selectedSedes && selectedSedes.length > 0) ? selectedSedes : clientSedes.map(s => s.sede);
        const sistemasList = dataState.sistemas;
        
        let tecnicosList = dataState.usuarios.filter(u => u.role.toLowerCase().includes('técnico') || u.role.toLowerCase().includes('tecnico')).map(u => u.name);
        if(activeClient) tecnicosList = dataState.usuarios.filter(u => (u.role.toLowerCase().includes('técnico') || u.role.toLowerCase().includes('tecnico')) && (u.assignedClient === activeClient || u.assignedClient === "TODOS")).map(u => u.name);
        if(tecnicosList.length === 0) tecnicosList = dataState.usuarios.map(u => u.name);

        const asignadoCounts = sedesList.map(sede => filtered.filter(t => t.sede === sede && t.estado === 'Asignado').length);
        const procesoCounts = sedesList.map(sede => filtered.filter(t => t.sede === sede && t.estado === 'En Proceso').length);
        const retrasadoCounts = sedesList.map(sede => filtered.filter(t => t.sede === sede && t.estado === 'Retrasado').length);
        const cumplidoCounts = sedesList.map(sede => filtered.filter(t => t.sede === sede && t.estado === 'Cumplido').length);

        if(this.charts.ticketSede) this.charts.ticketSede.destroy();
        this.charts.ticketSede = new Chart(document.getElementById('chart-ticket-sede').getContext('2d'), {
            type: 'bar', data: { labels: sedesList, datasets: [ { label: 'Asignados', data: asignadoCounts, backgroundColor: '#1E3A8A' }, { label: 'En Proceso', data: procesoCounts, backgroundColor: '#F59E0B' }, { label: 'Retrasados', data: retrasadoCounts, backgroundColor: '#EF4444' }, { label: 'Cumplidos', data: cumplidoCounts, backgroundColor: '#10B981' } ] },
            options: { responsive: true, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } }, plugins: { legend: { position: 'bottom' } } }
        });

        const totalFilt = filtered.length;
        const cumplidos = filtered.filter(t => t.estado === 'Cumplido').length; 
        const pctCumplidos = totalFilt > 0 ? ((cumplidos / totalFilt) * 100).toFixed(0) : 0;
                
        document.getElementById('analysis-text-1').innerText = `Análisis: Hay ${totalFilt} tickets activos (${pctCumplidos}% de efectividad de cumplimiento).`;
        
        const retrasados = filtered.filter(t => t.estado === 'Retrasado').length;
        document.getElementById('analysis-text-2').innerText = retrasados > 0 
            ? `⚠️ Alerta: Tienes ${retrasados} tickets retrasados. Prioriza su atención operativa inmediata.` 
            : `✅ Excelente: No hay tickets retrasados. El flujo de servicio es óptimo.`;

        const fallasPorSis = sistemasList.map(sis => ({sis, count: filtered.filter(t => t.sistema === sis).length})).sort((a,b)=>b.count-a.count);
        document.getElementById('analysis-text-3').innerText = (fallasPorSis[0] && fallasPorSis[0].count > 0)
            ? `🛠️ Mantenimiento: "${fallasPorSis[0].sis}" presenta la mayor carga de fallas (${fallasPorSis[0].count} casos).` 
            : `Distribución de sistemas estable.`;

        document.getElementById('analysis-text-4').innerText = `Carga Técnica: Revisa la gráfica de barras para balancear asignaciones si un técnico supera significativamente al resto.`;
        
        const avgSla = filtered.length > 0 ? (filtered.reduce((suma, t) => suma + parseFloat(t.sla || 0), 0) / filtered.length).toFixed(1) : 0;
        document.getElementById('analysis-text-5').innerText = `Cumplimiento SLA: El tiempo promedio proyectado de resolución general es de ${avgSla} días.`;
        
        document.getElementById('analysis-text-6').innerText = `Tendencia: Histórico de ${totalFilt} registros. Vigila variaciones bruscas en la curva.`;
        const fallasSedesCounts = sedesList.map(sede => filtered.filter(t => t.sede === sede && t.falla).length);
        if(this.charts.fallasSedes) this.charts.fallasSedes.destroy();
        this.charts.fallasSedes = new Chart(document.getElementById('chart-fallas-sedes').getContext('2d'), { type: 'bar', data: { labels: sedesList, datasets: [{ label: 'Fallas Reportadas', data: fallasSedesCounts, backgroundColor: '#EF4444' }] }, options: { responsive: true } });

        const sistemasCounts = sistemasList.map(sis => filtered.filter(t => t.sistema === sis).length);
        if(this.charts.ticketSistemas) this.charts.ticketSistemas.destroy();
        this.charts.ticketSistemas = new Chart(document.getElementById('chart-ticket-sistemas').getContext('2d'), { type: 'doughnut', data: { labels: sistemasList, datasets: [{ data: sistemasCounts, backgroundColor: ['#1E3A8A', '#FF6B35', '#10B981', '#F59E0B'] }] }, options: { responsive: true } });

        const ticketTecCounts = tecnicosList.map(tec => filtered.filter(t => t.tecnico === tec).length);
        if(this.charts.ticketTecnico) this.charts.ticketTecnico.destroy();
        this.charts.ticketTecnico = new Chart(document.getElementById('chart-ticket-tecnico').getContext('2d'), { type: 'bar', data: { labels: tecnicosList, datasets: [{ label: 'Tickets Asignados', data: ticketTecCounts, backgroundColor: '#FF6B35' }] }, options: { responsive: true } });

        const slaTecProm = tecnicosList.map(tec => {
            const tecTickets = filtered.filter(t => t.tecnico === tec);
            if(tecTickets.length === 0) return 0;
            return (tecTickets.reduce((acc, curr) => acc + parseFloat(curr.sla || 0), 0) / tecTickets.length).toFixed(1);
        });
        if(this.charts.ticketTecSla) this.charts.ticketTecSla.destroy();
        this.charts.ticketTecSla = new Chart(document.getElementById('chart-ticket-tec-sla').getContext('2d'), { type: 'bar', data: { labels: tecnicosList, datasets: [{ label: 'Promedio SLA (Días)', data: slaTecProm, backgroundColor: '#10B981' }] }, options: { responsive: true } });

        if(this.charts.tendenciaSedes) this.charts.tendenciaSedes.destroy();
        this.charts.tendenciaSedes = new Chart(document.getElementById('chart-tendencia-sedes').getContext('2d'), { type: 'line', data: { labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'], datasets: [{ label: 'Sedes con Novedades', data: [1, 2, 2, filtered.length], borderColor: '#0A192F', backgroundColor: 'rgba(10,25,47,0.1)', fill: true, tension: 0.3 }] }, options: { responsive: true } });
    },

        
    renderConnectedTechsTable() {
        // Soporte dual para cualquiera de los dos IDs que tenga la tabla en el HTML
        const tbody = document.getElementById('table-connected-techs') || document.getElementById('table-online-users');
        if(!tbody) return;
        
        let activeClient = (currentUser && currentUser.assignedClient && currentUser.assignedClient !== "TODOS") ? currentUser.assignedClient : activeClientContext;
        let techs = dataState.usuarios;
        
        // Filtrar por cliente asignado si el usuario no es Administrador global
        if(activeClient && currentUser && currentUser.role !== "Administrador") {
            techs = techs.filter(u => u.assignedClient === activeClient || u.assignedClient === "TODOS");
        }
        
        let html = '';
        if(techs.length === 0) {
            html = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No hay técnicos conectados.</td></tr>`;
        } else {
            techs.forEach(t => {
                const isOnline = t.lat && t.lng ? '<span style="color:#10B981;">🟢 Conectado GPS</span>' : '<span style="color:#EF4444;">🔴 Sin GPS</span>';
                html += `<tr>
                    <td><strong><i class="fas fa-user-circle" style="color:var(--secondary);"></i> ${t.name}</strong></td>
                    <td>${t.role}</td>
                    <td>${t.assignedClient || 'TODOS'}</td>
                    <td>${isOnline}</td>
                    <td>${t.lastLogin || 'Reciente'}</td>
                </tr>`;
            });
        }
        
        tbody.innerHTML = html;
    },
    initMap() {
        if(!this.map) {
            this.map = L.map('tech-map').setView([4.6097, -74.0817], 11);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
        }
        
        // Limpiar marcadores previos del mapa
        this.map.eachLayer((layer) => { 
            if (layer instanceof L.Marker) { 
                this.map.removeLayer(layer); 
            } 
        });
        
        // Añadir marcadores al mapa para cada usuario con coordenadas GPS activas
        dataState.usuarios.forEach(u => {
            if(u.lat && u.lng) {
                L.marker([u.lat, u.lng]).addTo(this.map).bindPopup(`<b>${u.name}</b><br>${u.role} (${u.assignedClient || 'TODOS'})`);
            }
        });

        setTimeout(() => this.map.invalidateSize(), 200);
        
        // Renderizar la lista de usuarios debajo del mapa
        this.renderConnectedTechsTable();
    },
    // --- CONEXIÓN A BASE DE DATOS EN LA NUBE ---
    saveStorage() {
        // 1. Intentar guardar copia local completa; si excede cuota (~5MB), guardar copia ligera
        try {
            localStorage.setItem('servitrack_db_cloud', JSON.stringify(dataState));
        } catch (err) {
            console.warn("QuotaExceededError o error en localStorage; guardando versión ligera sin binarios pesados:", err);
            try {
                const compactState = JSON.parse(JSON.stringify(dataState));
                if (compactState.tickets) {
                    compactState.tickets.forEach(t => {
                        if (t.cotizacionPdfData) {
                            t._hasPdfStored = true;
                            delete t.cotizacionPdfData;
                        }
                        if (Array.isArray(t.fotos) && t.fotos.length > 0) {
                            delete t.fotos;
                        }
                    });
                }
                localStorage.setItem('servitrack_db_cloud', JSON.stringify(compactState));
            } catch (err2) {
                console.error("No fue posible guardar ni siquiera la copia ligera en localStorage:", err2);
            }
        }

        // 2. Copia ligera exclusiva para Firestore (evita superar el límite de 1MB por documento)
        let lightState = JSON.parse(JSON.stringify(dataState));
        if (lightState.tickets) {
            lightState.tickets.forEach(t => {
                if (t.cotizacionPdfData && t.cotizacionPdfData.length > 50000) {
                    t._hasPdfStored = true;
                    delete t.cotizacionPdfData;
                }
            });
        }

        if (typeof db !== 'undefined') {
            db.collection("plataforma").doc("estadoGlobal").set(lightState)
                .then(() => console.log("Datos sincronizados en la nube exitosamente."))
                .catch((error) => console.error("Error sincronizando en la nube: ", error));
        }
    },
    
    loadStorage() {
        const saved = localStorage.getItem('servitrack_db_cloud');
        if(saved) {
            try {
                dataState = JSON.parse(saved);
            } catch(e) { console.error(e); }
        }

       db.collection("plataforma").doc("estadoGlobal").onSnapshot((doc) => {
            if (doc.exists) {
                const cloudData = doc.data();
                if (cloudData && cloudData.tickets) {
                    cloudData.tickets.forEach(cloudT => {
                        const localT = (dataState.tickets || []).find(t => t.id === cloudT.id);
                        if (localT) {
                            if (localT.cotizacionPdfData && !cloudT.cotizacionPdfData) {
                                cloudT.cotizacionPdfData = localT.cotizacionPdfData;
                            }
                            if (localT.cotizacionPdfName && !cloudT.cotizacionPdfName) {
                                cloudT.cotizacionPdfName = localT.cotizacionPdfName;
                            }
                        }
                    });
                    dataState = cloudData;
                    localStorage.setItem('servitrack_db_cloud', JSON.stringify(dataState));
                    if (currentUser) {
                        this.renderAll();
                    }
                }
            } else {
                this.saveStorage();
            }
        });
    },

subirCotizacionPdf(ticket, file, callback) {
        try {
            const reader = new FileReader();

            reader.onerror = () => {
                console.error("Error leyendo el archivo PDF:", reader.error);
                if (typeof callback === 'function') callback(false, "Error al leer el archivo local.");
            };

            reader.onload = (uploadEvent) => {
                const base64Data = uploadEvent.target.result;
                if (!base64Data) {
                    if (typeof callback === 'function') callback(false, "El archivo está vacío.");
                    return;
                }

                const fechaSubida = this.getColombiaISO();
                const targetTicket = (dataState.tickets || []).find(t => t.id === ticket.id) || ticket;

                targetTicket.cotizacionPdfName = file.name;
                targetTicket.cotizacionPdfData = base64Data;
                targetTicket.fechaSubidaCotizacion = fechaSubida;
                targetTicket.estado = 'En Proceso (Validación Cotización)';

                this.saveStorage();

                const sizeInBytes = new Blob([base64Data]).size;
                if (sizeInBytes < 950000 && typeof db !== 'undefined') {
                    db.collection("cotizacionesPDF").doc(targetTicket.id).set({
                        fileName: file.name,
                        fileData: base64Data,
                        updatedAt: fechaSubida
                    }).catch(err => {
                        console.warn("No se pudo guardar el PDF en la colección dedicada:", err);
                    });
                } else if (sizeInBytes >= 950000) {
                    console.warn("El PDF supera ~950 KB (límite de documento en Firestore); se mantiene en memoria local.");
                }

                if (typeof callback === 'function') callback(true);
            };

            reader.readAsDataURL(file);
        } catch (err) {
            console.error("Excepción en subirCotizacionPdf:", err);
            if (typeof callback === 'function') callback(false, err.message);
        }
    },
    obtenerPdfCotizacion(ticketId, successCallback) {
        const ticket = dataState.tickets.find(t => t.id === ticketId);
        if(ticket && ticket.cotizacionPdfData) {
            successCallback(ticket.cotizacionPdfData, ticket.cotizacionPdfName);
            return;
        }
        // Si no está en memoria local, buscarlo en la colección dedicada de Firestore
        db.collection("cotizacionesPDF").doc(ticketId).get().then((doc) => {
            if (doc.exists) {
                const data = doc.data();
                if(ticket) {
                    ticket.cotizacionPdfData = data.fileData;
                    ticket.cotizacionPdfName = data.fileName;
                }
                successCallback(data.fileData, data.fileName);
            } else {
                alert("No se encontró el archivo PDF adjunto en la nube.");
            }
        }).catch(err => {
            console.error("Error al recuperar PDF:", err);
            alert("Error al descargar el archivo PDF.");
        });
    },
// SOLUCIÓN 6: Depuración de datos a cero
purgeData(tipo) {
        // Validar nuevo privilegio
        if (!currentUser.perms.includes("Borrar Datos") && currentUser.role !== "Administrador") {
            alert("No tienes el privilegio 'Borrar Datos' asignado a tu usuario.");
            return;
        }

        const confirmacion = prompt(`ADVERTENCIA: Vas a eliminar ${tipo}. Escribe "CONFIRMAR":`);
        if (confirmacion === "CONFIRMAR") {
            if (tipo === 'tickets') {
                const clienteBorrar = document.getElementById('purge-client-select').value;
                if (clienteBorrar === "TODOS") {
                    dataState.tickets = [];
                    alert("Todos los tickets de la base de datos han sido borrados.");
                } else {
                    const inicial = dataState.tickets.length;
                    dataState.tickets = dataState.tickets.filter(t => t.cliente !== clienteBorrar);
                    alert(`Se eliminaron ${inicial - dataState.tickets.length} tickets de ${clienteBorrar}.`);
                }
            } else if (tipo === 'clientes') {
                dataState.clientes = []; dataState.sedes = [];
                alert("Todos los clientes y sedes han sido borrados.");
            }
            this.saveStorage();
            this.renderAll();
        }
    },

        deleteTicket(ticketId) {
        if (!currentUser) return;
        const puedeBorrar = currentUser.role === "Administrador" || (Array.isArray(currentUser.perms) && currentUser.perms.includes("Borrar Datos"));
        if (!puedeBorrar) {
            alert("No tienes el privilegio 'Borrar Datos' para eliminar tickets.");
            return;
        }
        if (confirm(`¿Deseas eliminar permanentemente el ticket ${ticketId}?`)) {
            dataState.tickets = (dataState.tickets || []).filter(t => t.id !== ticketId);
            this.saveStorage();
            this.renderTicketsTable();
            if (typeof this.renderDashboard === 'function') this.renderDashboard();
            alert(`Ticket ${ticketId} eliminado.`);
        }
    },


    calcularDuracionDiasHoras(inicioStr, finStr) {
        if (!inicioStr || !finStr) return 'N/A';
        const inicio = new Date(inicioStr);
        const fin = new Date(finStr);
        if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) return 'N/A';
        const diffMs = fin - inicio;
        if (diffMs <= 0) return '0 días, 0.0 horas';
        const totalHoras = diffMs / (1000 * 60 * 60);
        const dias = Math.floor(totalHoras / 24);
        const horasRestantes = (totalHoras - (dias * 24)).toFixed(1);
        const etiquetaDias = dias === 1 ? '1 día' : `${dias} días`;
        return `${etiquetaDias}, ${horasRestantes} horas`;
    },
// SOLUCIÓN 10, 11 y 12: Descargar informe avanzado Excel/CSV con filtros
exportarTicketsAvanzado() {
        const fechaIni = document.getElementById('export-fecha-ini').value;
        const fechaFin = document.getElementById('export-fecha-fin').value;
        const isTecnicoUser = this.esPerfilTecnico(currentUser);
        const tech = isTecnicoUser && currentUser
            ? currentUser.name.trim().toLowerCase()
            : (document.getElementById('export-tecnico').value || '').trim().toLowerCase();

        let dataExport = dataState.tickets || [];
        if (tech) dataExport = dataExport.filter(t => (t.tecnico || '').toLowerCase().includes(tech));
        if (fechaIni) dataExport = dataExport.filter(t => (t.fechaCreacion ? t.fechaCreacion.substring(0, 10) : t.fecha) >= fechaIni);
        if (fechaFin) dataExport = dataExport.filter(t => (t.fechaCreacion ? t.fechaCreacion.substring(0, 10) : t.fecha) <= fechaFin);

        if (dataExport.length === 0) {
            alert("No hay datos para exportar con estos filtros.");
            return;
        }

        const escaparCsv = (val) => {
            const texto = val === null || val === undefined ? 'N/A' : String(val);
            return `"${texto.replace(/"/g, '""')}"`;
        };

        const encabezados = [
            "ID",
            "Cliente",
            "Sede",
            "Sistema",
            "Falla",
            "Técnico",
            "Estado",
            "Observaciones de Creación",
            "Creación",
            "1a Atención",
            "Subida Cotización",
            "Validación Cotización",
            "2a Intervención",
            "Cierre a Satisfacción",
            "Rechazos Cotización",
            "Tiempo Fase 1: Creación a 1a Atención (Días y Horas)",
            "Tiempo Fase 2: 1a Atención a Subida Cotización (Días y Horas)",
            "Tiempo Fase 3: Subida a Validación Cotización (Días y Horas)",
            "Tiempo Fase 4: Validación a 2a Intervención (Días y Horas)",
            "Tiempo Fase 5: Creación a Cierre Total (Días y Horas)"
        ];

        const lineas = [encabezados.map(escaparCsv).join(",")];

        dataExport.forEach(t => {
            const fechaBase = t.fechaCreacion || t.fecha;
            const baseFase2 = t.fechaInicioAtencion || fechaBase;
            const baseFase4 = t.fechaAprobacionCotizacion || t.fechaSubidaCotizacion;

            const fila = [
                t.id,
                t.cliente,
                t.sede,
                t.sistema,
                t.falla,
                t.tecnico,
                t.estado,
                t.desc || 'Sin observaciones registradas',
                fechaBase || 'N/A',
                t.fechaInicioAtencion || 'N/A',
                t.fechaSubidaCotizacion || 'N/A',
                t.fechaAprobacionCotizacion || 'N/A',
                t.fechaFinEjecucion || 'N/A',
                t.fechaCumplido || 'N/A',
                t.rejectionCount || 0,
                this.calcularDuracionDiasHoras(fechaBase, t.fechaInicioAtencion),
                this.calcularDuracionDiasHoras(baseFase2, t.fechaSubidaCotizacion),
                this.calcularDuracionDiasHoras(t.fechaSubidaCotizacion, t.fechaAprobacionCotizacion),
                this.calcularDuracionDiasHoras(baseFase4, t.fechaFinEjecucion),
                this.calcularDuracionDiasHoras(fechaBase, t.fechaCumplido)
            ];

            lineas.push(fila.map(escaparCsv).join(","));
        });

        const csvConBom = "\uFEFF" + lineas.join("\r\n");
        const blob = new Blob([csvConBom], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "Informe_Detallado_Tiempos_ServiTrack.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

// SOLUCIÓN 9: Ubicación GPS real de los técnicos
updateLocation() {
    if (navigator.geolocation && currentUser) {
        navigator.geolocation.getCurrentPosition(
            pos => {
                const userIndex = dataState.usuarios.findIndex(u => u.name === currentUser.name);
                if (userIndex !== -1) {
                    dataState.usuarios[userIndex].lat = pos.coords.latitude;
                    dataState.usuarios[userIndex].lng = pos.coords.longitude;
                    this.saveStorage();
                }
            },
            () => {
                console.log("Permiso GPS denegado.");
            }
        );
    }
},
 renderConnectedTechTable() {
        const tOnline = document.getElementById('table-online-users');
        if (tOnline) {
            tOnline.innerHTML = '';
            dataState.usuarios.forEach(u => {
                const isOnline = u.lat && u.lng ? '<span style="color:#10B981;">🟢 Conectado GPS</span>' : '<span style="color:#EF4444;">🔴 Sin GPS</span>';
                const lastLog = u.lastLogin ? u.lastLogin : 'Nunca';
                const uClient = u.assignedClient || 'TODOS';
                tOnline.innerHTML += `<tr>
                    <td><strong>${u.name}</strong></td>
                    <td>${u.role}</td>
                    <td>${uClient}</td>
                    <td>${isOnline}</td>
                    <td>${lastLog}</td>
                </tr>`;
            });
        }
    },
  
};

window.onload = () => app.init();
