/**
 * ARCHIVO PRINCIPAL DE LA APLICACIÓN
 * ==================================
 * Aquí va toda la lógica de la interfaz de usuario (UI)
 * y la coordinación entre módulos
 */

// ============================================
// 1. INICIALIZACIÓN DE ELEMENTOS DEL DOM
// ============================================

// Pantallas
const authScreen = document.getElementById('authScreen');
const dashboardScreen = document.getElementById('dashboardScreen');

// Formularios de autenticación
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginFormElement = document.getElementById('loginFormElement');
const registerFormElement = document.getElementById('registerFormElement');

// Botones de cambio de vista
const switchToRegister = document.getElementById('switchToRegister');
const switchToLogin = document.getElementById('switchToLogin');

// Elementos del dashboard
const logoutBtn = document.getElementById('logoutBtn');
const userInitial = document.getElementById('userInitial');
const userName = document.getElementById('userName');
const userId = document.getElementById('userId');
const balanceAmount = document.getElementById('balanceAmount');
const transactionCount = document.getElementById('transactionCount');

// Tabs
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

// Formularios de transacciones
const depositFormElement = document.getElementById('depositFormElement');
const withdrawFormElement = document.getElementById('withdrawFormElement');
const transferFormElement = document.getElementById('transferFormElement');

// Campos de entrada
const depositAmount = document.getElementById('depositAmount');
const withdrawAmount = document.getElementById('withdrawAmount');
const transferRecipient = document.getElementById('transferRecipient');
const transferAmount = document.getElementById('transferAmount');

// Botones rápidos de retiro
const quickButtons = document.querySelectorAll('.quick-btn');

// Alertas
const loginError = document.getElementById('loginError');
const registerError = document.getElementById('registerError');
const depositError = document.getElementById('depositError');
const depositSuccess = document.getElementById('depositSuccess');
const withdrawError = document.getElementById('withdrawError');
const withdrawSuccess = document.getElementById('withdrawSuccess');
const transferError = document.getElementById('transferError');
const transferSuccess = document.getElementById('transferSuccess');

// Lista de transacciones
const transactionsList = document.getElementById('transactionsList');
const noTransactions = document.getElementById('noTransactions');

// ============================================
// 2. FUNCIONES AUXILIARES
// ============================================

/**
 * Mostrar una alerta de error
 */
function showError(errorElement, message) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    // Ocultar después de 5 segundos
    setTimeout(() => {
        errorElement.style.display = 'none';
    }, 5000);
}

/**
 * Mostrar una alerta de éxito
 */
function showSuccess(successElement, message) {
    successElement.textContent = message;
    successElement.style.display = 'block';
    // Ocultar después de 5 segundos
    setTimeout(() => {
        successElement.style.display = 'none';
    }, 5000);
}

/**
 * Cambiar entre pantallas
 */
function switchScreen(show, hide) {
    show.classList.add('active');
    hide.classList.remove('active');
}

/**
 * Cambiar de tab
 */
function switchTab(tabName) {
    // Desactivar todos los tabs
    tabPanes.forEach(pane => pane.classList.remove('active'));
    tabButtons.forEach(btn => btn.classList.remove('active'));

    // Activar el tab seleccionado
    const tabPane = document.getElementById(tabName + 'Tab');
    if (tabPane) {
        tabPane.classList.add('active');
    }

    // Marcar el botón activo
    event.target.classList.add('active');
}

/**
 * Formatear un número como moneda
 */
function formatCurrency(value) {
    return '$' + parseInt(value).toLocaleString('es-CO');
}

/**
 * Limpiar un formulario
 */
function clearForm(form) {
    form.reset();
}

/**
 * Actualizar la UI del dashboard con datos del usuario
 */
function updateDashboard() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    // Obtener inicial del nombre
    const initial = user.username.charAt(0).toUpperCase();

    // Obtener historial de transacciones
    const transactions = Transactions.getTransactionHistory(user.username);

    // Actualizar elementos
    userInitial.textContent = initial;
    userName.textContent = user.username;
    userId.textContent = user.id;
    balanceAmount.textContent = formatCurrency(user.balance);
    transactionCount.textContent = transactions.length;

    // Actualizar información del perfil
    document.getElementById('profileUsername').textContent = user.username;
    document.getElementById('profileUserId').textContent = user.id;
    document.getElementById('profileBalance').textContent = formatCurrency(user.balance);
    document.getElementById('profileTransactions').textContent = transactions.length;

    // Actualizar historial
    updateTransactionHistory();
}

/**
 * Actualizar el historial de transacciones mostrado
 */
function updateTransactionHistory() {
    const user = Auth.getCurrentUser();
    const transactions = Transactions.getTransactionHistory(user.username);

    // Limpiar lista
    transactionsList.innerHTML = '';

    if (transactions.length === 0) {
        noTransactions.style.display = 'block';
        return;
    }

    noTransactions.style.display = 'none';

    // Mostrar transacciones en orden inverso (más recientes primero)
    transactions.reverse().forEach(txn => {
        const formatted = Transactions.formatTransaction(txn);

        // Determinar si es positivo o negativo
        const isPositive = txn.type === 'deposit' || txn.type === 'transfer-received';
        const amountClass = isPositive ? 'positive' : 'negative';
        const amountPrefix = isPositive ? '+' : '-';

        // Crear HTML del elemento de transacción
        const html = `
            <div class="transaction-item ${txn.type}">
                <div class="transaction-icon">${formatted.icon}</div>
                <div class="transaction-details">
                    <div class="transaction-type">${formatted.typeLabel}</div>
                    <div class="transaction-info">
                        ${formatted.dateFormatted}
                    </div>
                </div>
                <div class="transaction-amount ${amountClass}">
                    ${amountPrefix}$${formatted.amountFormatted}
                </div>
            </div>
        `;

        transactionsList.innerHTML += html;
    });
}

// ============================================
// 3. EVENT LISTENERS - AUTENTICACIÓN
// ============================================

/**
 * EVENTO: Cambiar a formulario de registro
 */
switchToRegister.addEventListener('click', () => {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    loginError.style.display = 'none';
});

/**
 * EVENTO: Cambiar a formulario de login
 */
switchToLogin.addEventListener('click', () => {
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    registerError.style.display = 'none';
});

/**
 * EVENTO: Enviar formulario de login
 */
loginFormElement.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('loginUser').value;
    const password = document.getElementById('loginPassword').value;

    // Intentar iniciar sesión
    const result = Auth.login(username, password);

    if (result.success) {
        // Limpiar formulario
        clearForm(loginFormElement);
        
        // Cambiar a dashboard
        switchScreen(dashboardScreen, authScreen);
        
        // Actualizar interfaz
        updateDashboard();
    } else {
        // Mostrar error
        showError(loginError, result.message);
    }
});

/**
 * EVENTO: Enviar formulario de registro
 */
registerFormElement.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('registerUser').value;
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;

    // Validar que las contraseñas coincidan
    if (password !== passwordConfirm) {
        showError(registerError, 'Las contraseñas no coinciden');
        return;
    }

    // Intentar registrarse
    const result = Auth.register(username, password);

    if (result.success) {
        // Limpiar formulario
        clearForm(registerFormElement);
        
        // Cambiar a dashboard
        switchScreen(dashboardScreen, authScreen);
        
        // Actualizar interfaz
        updateDashboard();
    } else {
        // Mostrar error
        showError(registerError, result.message);
    }
});

/**
 * EVENTO: Cerrar sesión
 */
logoutBtn.addEventListener('click', () => {
    Auth.logout();
    loginFormElement.reset();
    registerFormElement.reset();
    switchScreen(authScreen, dashboardScreen);
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
});

// ============================================
// 4. EVENT LISTENERS - NAVEGACIÓN DE TABS
// ============================================

tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tabName = btn.getAttribute('data-tab');
        
        // Desactivar todos los tabs
        tabPanes.forEach(pane => pane.classList.remove('active'));
        tabButtons.forEach(b => b.classList.remove('active'));
        
        // Activar el seleccionado
        const tabPane = document.getElementById(tabName + 'Tab');
        if (tabPane) {
            tabPane.classList.add('active');
        }
        btn.classList.add('active');
    });
});

// ============================================
// 5. EVENT LISTENERS - TRANSACCIONES
// ============================================

/**
 * EVENTO: Enviar formulario de consignación
 */
depositFormElement.addEventListener('submit', (e) => {
    e.preventDefault();

    const user = Auth.getCurrentUser();
    const amount = depositAmount.value;

    // Procesar depósito
    const result = Transactions.deposit(user.username, amount);

    if (result.success) {
        showSuccess(depositSuccess, result.message);
        clearForm(depositFormElement);
        updateDashboard();
    } else {
        showError(depositError, result.message);
    }
});

/**
 * EVENTO: Enviar formulario de retiro
 */
withdrawFormElement.addEventListener('submit', (e) => {
    e.preventDefault();

    const user = Auth.getCurrentUser();
    const amount = withdrawAmount.value;

    // Procesar retiro
    const result = Transactions.withdraw(user.username, amount);

    if (result.success) {
        showSuccess(withdrawSuccess, result.message);
        clearForm(withdrawFormElement);
        updateDashboard();
    } else {
        showError(withdrawError, result.message);
    }
});

/**
 * EVENTO: Botones rápidos de retiro
 */
quickButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const amount = btn.getAttribute('data-amount');
        const user = Auth.getCurrentUser();

        // Procesar retiro
        const result = Transactions.withdraw(user.username, amount);

        if (result.success) {
            showSuccess(withdrawSuccess, result.message);
            withdrawAmount.value = '';
            updateDashboard();
        } else {
            showError(withdrawError, result.message);
        }
    });
});

/**
 * EVENTO: Enviar formulario de transferencia
 */
transferFormElement.addEventListener('submit', (e) => {
    e.preventDefault();

    const user = Auth.getCurrentUser();
    const recipient = transferRecipient.value;
    const amount = transferAmount.value;

    // Procesar transferencia
    const result = Transactions.transfer(user.username, recipient, amount);

    if (result.success) {
        showSuccess(transferSuccess, result.message);
        clearForm(transferFormElement);
        updateDashboard();
    } else {
        showError(transferError, result.message);
    }
});

/**
 * EVENTO: Filtrar números en inputs
 */
[depositAmount, withdrawAmount, transferAmount].forEach(input => {
    input.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
});

// ============================================
// 6. INICIALIZACIÓN
// ============================================

// Mostrar pantalla de autenticación al cargar
window.addEventListener('DOMContentLoaded', () => {
    switchScreen(authScreen, dashboardScreen);
});
