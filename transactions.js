/**
 * MÓDULO DE TRANSACCIONES
 * =======================
 * Gestiona todas las operaciones bancarias (depósitos, retiros, transferencias)
 * 
 * Este módulo es responsable de:
 * - Registrar depósitos
 * - Procesar retiros
 * - Realizar transferencias entre usuarios
 * - Generar historial de transacciones
 */

const Transactions = {
    /**
     * CONSIGNACIÓN (DEPÓSITO)
     * Añade dinero a la cuenta del usuario
     * 
     * @param {string} username - Usuario que realiza el depósito
     * @param {number} amount - Cantidad a depositar
     * @returns {Object} { success: boolean, message: string, transaction: Object }
     */
    deposit(username, amount) {
        // Validación 1: Cantidad válida
        const numAmount = parseInt(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            return {
                success: false,
                message: 'Ingresa un monto válido'
            };
        }

        // Validación 2: Monto razonable
        if (numAmount > 10000000) {
            return {
                success: false,
                message: 'El monto excede el límite permitido'
            };
        }

        // Obtener usuario
        const user = Storage.getUserByUsername(username);
        if (!user) {
            return {
                success: false,
                message: 'Usuario no encontrado'
            };
        }

        // Calcular nuevo saldo
        const newBalance = user.balance + numAmount;

        // Actualizar saldo del usuario
        Storage.updateUser(username, { balance: newBalance });

        // Crear objeto de transacción
        const transaction = {
            id: this.generateTransactionId(),
            username: username,
            type: 'deposit', // Tipo de transacción
            amount: numAmount,
            description: 'Consignación',
            balance: newBalance,
            timestamp: new Date().toISOString(),
            recipientUsername: null
        };

        // Guardar transacción en historial
        Storage.saveTransaction(transaction);

        // Actualizar sesión actual si es el usuario logueado
        if (Auth.currentUser && Auth.currentUser.username === username) {
            Auth.currentUser.balance = newBalance;
        }

        return {
            success: true,
            message: 'Consignación exitosa',
            transaction: transaction
        };
    },

    /**
     * RETIRO
     * Saca dinero de la cuenta del usuario
     * 
     * @param {string} username - Usuario que realiza el retiro
     * @param {number} amount - Cantidad a retirar
     * @returns {Object} { success: boolean, message: string, transaction: Object }
     */
    withdraw(username, amount) {
        // Validación 1: Cantidad válida
        const numAmount = parseInt(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            return {
                success: false,
                message: 'Ingresa un monto válido'
            };
        }

        // Obtener usuario
        const user = Storage.getUserByUsername(username);
        if (!user) {
            return {
                success: false,
                message: 'Usuario no encontrado'
            };
        }

        // Validación 2: Saldo suficiente
        if (user.balance < numAmount) {
            return {
                success: false,
                message: `Saldo insuficiente. Tu saldo es: $${user.balance.toLocaleString()}`
            };
        }

        // Calcular nuevo saldo
        const newBalance = user.balance - numAmount;

        // Actualizar saldo del usuario
        Storage.updateUser(username, { balance: newBalance });

        // Crear objeto de transacción
        const transaction = {
            id: this.generateTransactionId(),
            username: username,
            type: 'withdraw', // Tipo de transacción
            amount: numAmount,
            description: 'Retiro',
            balance: newBalance,
            timestamp: new Date().toISOString(),
            recipientUsername: null
        };

        // Guardar transacción en historial
        Storage.saveTransaction(transaction);

        // Actualizar sesión actual si es el usuario logueado
        if (Auth.currentUser && Auth.currentUser.username === username) {
            Auth.currentUser.balance = newBalance;
        }

        return {
            success: true,
            message: 'Retiro exitoso',
            transaction: transaction
        };
    },

    /**
     * TRANSFERENCIA
     * Transfiere dinero de un usuario a otro
     * 
     * @param {string} senderUsername - Usuario que envía
     * @param {string} recipientUsername - Usuario que recibe
     * @param {number} amount - Cantidad a transferir
     * @returns {Object} { success: boolean, message: string, transaction: Object }
     */
    transfer(senderUsername, recipientUsername, amount) {
        // Validación 1: Cantidad válida
        const numAmount = parseInt(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            return {
                success: false,
                message: 'Ingresa un monto válido'
            };
        }

        // Validación 2: Destinatario diferente al remitente
        if (senderUsername.trim() === recipientUsername.trim()) {
            return {
                success: false,
                message: 'No puedes transferir dinero a tu propia cuenta'
            };
        }

        // Obtener usuario remitente
        const sender = Storage.getUserByUsername(senderUsername);
        if (!sender) {
            return {
                success: false,
                message: 'Usuario remitente no encontrado'
            };
        }

        // Validación 3: Saldo suficiente
        if (sender.balance < numAmount) {
            return {
                success: false,
                message: `Saldo insuficiente. Tu saldo es: $${sender.balance.toLocaleString()}`
            };
        }

        // Obtener usuario destinatario
        const recipient = Storage.getUserByUsername(recipientUsername.trim());
        if (!recipient) {
            return {
                success: false,
                message: 'El usuario destinatario no existe'
            };
        }

        // Calcular nuevos saldos
        const newSenderBalance = sender.balance - numAmount;
        const newRecipientBalance = recipient.balance + numAmount;

        // Actualizar saldos
        Storage.updateUser(senderUsername, { balance: newSenderBalance });
        Storage.updateUser(recipientUsername.trim(), { balance: newRecipientBalance });

        // Crear transacción para remitente
        const senderTransaction = {
            id: this.generateTransactionId(),
            username: senderUsername,
            type: 'transfer-sent', // Dinero enviado
            amount: numAmount,
            description: `Transferencia a ${recipientUsername.trim()}`,
            balance: newSenderBalance,
            timestamp: new Date().toISOString(),
            recipientUsername: recipientUsername.trim()
        };

        // Crear transacción para destinatario
        const recipientTransaction = {
            id: this.generateTransactionId(),
            username: recipientUsername.trim(),
            type: 'transfer-received', // Dinero recibido
            amount: numAmount,
            description: `Transferencia de ${senderUsername}`,
            balance: newRecipientBalance,
            timestamp: new Date().toISOString(),
            senderUsername: senderUsername
        };

        // Guardar ambas transacciones
        Storage.saveTransaction(senderTransaction);
        Storage.saveTransaction(recipientTransaction);

        // Actualizar sesión actual si es el remitente
        if (Auth.currentUser && Auth.currentUser.username === senderUsername) {
            Auth.currentUser.balance = newSenderBalance;
        }

        return {
            success: true,
            message: 'Transferencia realizada exitosamente',
            transaction: senderTransaction
        };
    },

    /**
     * HELPER: Generar un ID único para cada transacción
     */
    generateTransactionId() {
        return 'TXN_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    },

    /**
     * Obtener todas las transacciones de un usuario
     */
    getTransactionHistory(username) {
        return Storage.getUserTransactions(username);
    },

    /**
     * Formatear una transacción para mostrar en la UI
     */
    formatTransaction(transaction) {
        const icons = {
            'deposit': '💰',
            'withdraw': '🏧',
            'transfer-sent': '📤',
            'transfer-received': '📥'
        };

        const typeLabels = {
            'deposit': 'Consignación',
            'withdraw': 'Retiro',
            'transfer-sent': 'Envío',
            'transfer-received': 'Recibido'
        };

        return {
            ...transaction,
            icon: icons[transaction.type],
            typeLabel: typeLabels[transaction.type],
            dateFormatted: new Date(transaction.timestamp).toLocaleString('es-CO'),
            amountFormatted: transaction.amount.toLocaleString()
        };
    }
};
