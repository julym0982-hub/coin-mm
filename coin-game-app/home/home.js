document.addEventListener('DOMContentLoaded', function() {
    let currentBalance = parseInt(localStorage.getItem('coinBalance')) || 12365;
    const balanceSpan = document.getElementById('balance');
    const claimBtn = document.getElementById('claimTaskBtn');
    const watchBtns = document.querySelectorAll('.watch-btn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const tickOverlay = document.getElementById('tickOverlay');
    const tickMessage = document.getElementById('tickMessage');

    balanceSpan.textContent = currentBalance.toLocaleString();

    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }

    function showTick(message, coinAmount) {
        tickMessage.textContent = message;
        tickOverlay.classList.add('show');
        
        // Update balance
        currentBalance += coinAmount;
        balanceSpan.textContent = currentBalance.toLocaleString();
        localStorage.setItem('coinBalance', currentBalance);

        setTimeout(() => tickOverlay.classList.remove('show'), 2000);
    }

    claimBtn.addEventListener('click', function() {
        showToast('Claiming task...');
        setTimeout(() => showTick('+200 Coins', 200), 1500);
    });

    watchBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const reward = this.closest('.task-card').querySelector('.task-reward').textContent;
            const amount = parseInt(reward.replace(/[^0-9]/g, ''));
            showToast('Watching video...');
            setTimeout(() => showTick(`+${amount} Coins`, amount), 1500);
        });
    });

    // Navigation micro-interactions
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            this.classList.add('active');
        });
    });
});