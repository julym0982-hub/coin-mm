document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const balanceSpan = document.getElementById('balance');
    const amountInput = document.getElementById('amountInput');
    const amountHint = document.getElementById('amountHint');
    const methodSelect = document.getElementById('methodSelect');
    const kbzFields = document.getElementById('kbzFields');
    const waveFields = document.getElementById('waveFields');
    const binanceFields = document.getElementById('binanceFields');
    const withdrawBtn = document.getElementById('withdrawBtn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const telegramBtn = document.getElementById('telegramBtn');
    const discordBtn = document.getElementById('discordBtn');

    // Get balance from localStorage or use default
    let currentBalance = parseInt(localStorage.getItem('coinBalance')) || 12365;
    balanceSpan.textContent = currentBalance.toLocaleString();

    const MIN_WITHDRAW = 100000;

    // Show/hide method fields based on selection
    methodSelect.addEventListener('change', function() {
        // Hide all first
        kbzFields.classList.add('hidden');
        waveFields.classList.add('hidden');
        binanceFields.classList.add('hidden');

        const selected = this.value;
        if (selected === 'kbz') {
            kbzFields.classList.remove('hidden');
        } else if (selected === 'wave') {
            waveFields.classList.remove('hidden');
        } else if (selected === 'binance') {
            binanceFields.classList.remove('hidden');
        }
    });

    // Validate amount as user types
    amountInput.addEventListener('input', function() {
        const value = parseInt(this.value) || 0;
        if (value < MIN_WITHDRAW) {
            amountHint.textContent = `Minimum ${MIN_WITHDRAW.toLocaleString()} coins required`;
            amountHint.style.color = '#e74c3c';
        } else if (value > currentBalance) {
            amountHint.textContent = `Insufficient balance. You have ${currentBalance.toLocaleString()} coins`;
            amountHint.style.color = '#e74c3c';
        } else {
            amountHint.textContent = '✓ Valid amount';
            amountHint.style.color = '#27ae60';
        }
    });

    // Withdraw button click
    withdrawBtn.addEventListener('click', function() {
        const amount = parseInt(amountInput.value) || 0;
        const method = methodSelect.value;

        // Validation
        if (!method) {
            showToast('Please select a withdrawal method');
            return;
        }

        if (amount < MIN_WITHDRAW) {
            showToast(`Minimum withdraw is ${MIN_WITHDRAW.toLocaleString()} coins`);
            return;
        }

        if (amount > currentBalance) {
            showToast('Insufficient balance');
            return;
        }

        // Validate method-specific fields
        if (method === 'kbz') {
            const phone = document.getElementById('kbzPhone').value.trim();
            const name = document.getElementById('kbzName').value.trim();
            if (!phone || !name) {
                showToast('Please fill all KBZ Pay fields');
                return;
            }
            if (!/^09\d{7,11}$/.test(phone)) {
                showToast('Invalid phone number (must start with 09)');
                return;
            }
        } else if (method === 'wave') {
            const phone = document.getElementById('wavePhone').value.trim();
            const name = document.getElementById('waveName').value.trim();
            if (!phone || !name) {
                showToast('Please fill all Wave Pay fields');
                return;
            }
            if (!/^09\d{7,11}$/.test(phone)) {
                showToast('Invalid phone number (must start with 09)');
                return;
            }
        } else if (method === 'binance') {
            const id = document.getElementById('binanceId').value.trim();
            if (!id) {
                showToast('Please enter Binance Account ID');
                return;
            }
        }

        // Process withdrawal
        currentBalance -= amount;
        balanceSpan.textContent = currentBalance.toLocaleString();
        localStorage.setItem('coinBalance', currentBalance);

        // Show success message
        showToast(`Withdrawal request submitted!\n${amount.toLocaleString()} coins will be sent to your ${method.toUpperCase()} account.`);

        // Clear form
        amountInput.value = '';
        methodSelect.value = '';
        document.querySelectorAll('.method-fields input').forEach(input => input.value = '');
        kbzFields.classList.add('hidden');
        waveFields.classList.add('hidden');
        binanceFields.classList.add('hidden');
        amountHint.textContent = `Minimum ${MIN_WITHDRAW.toLocaleString()} coins`;
        amountHint.style.color = '#e74c3c';
    });

    // Social buttons
    telegramBtn.addEventListener('click', function() {
        showToast('Opening Telegram... (Demo)');
        // window.open('https://t.me/yourchannel', '_blank');
    });

    discordBtn.addEventListener('click', function() {
        showToast('Opening Discord... (Demo)');
        // window.open('https://discord.gg/yourserver', '_blank');
    });

    // Helper function to show toast
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // Navigation micro-interactions
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            this.classList.add('active');
        });
    });
});