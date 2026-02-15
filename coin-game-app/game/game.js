document.addEventListener('DOMContentLoaded', function() {
    let currentBalance = parseInt(localStorage.getItem('coinBalance')) || 12365;
    document.getElementById('balance').textContent = currentBalance.toLocaleString();

    // Spin Now button
    document.getElementById('spinNowBtn').addEventListener('click', function() {
        window.location.href = '../spin/index.html';
    });

    // Game Start buttons
    document.getElementById('gameStartBtn').addEventListener('click', startGame);
    document.getElementById('gameStartBtn2').addEventListener('click', startGame);

    function startGame() {
        window.location.href = '../gameplay/index.html';
    }

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            this.classList.add('active');
        });
    });
});