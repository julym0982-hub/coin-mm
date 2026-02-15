document.addEventListener('DOMContentLoaded', function() {
    let currentBalance = parseInt(localStorage.getItem('coinBalance')) || 12365;
    const balanceSpan = document.getElementById('balance');
    const spinBtn = document.getElementById('spinBtn');
    const wheel = document.getElementById('wheel');
    const resultDiv = document.getElementById('result');
    const winModal = document.getElementById('winModal');
    const tryModal = document.getElementById('tryModal');
    const winAmountSpan = document.getElementById('winAmount');
    
    balanceSpan.textContent = currentBalance.toLocaleString();

    // Segments data
    const segments = [
        { value: 100, type: 'coin' },
        { value: 200, type: 'coin' },
        { value: 30, type: 'coin' },
        { value: 20, type: 'coin' },
        { value: 500, type: 'coin' },
        { value: 0, type: 'try' }
    ];

    // Probabilities: 100(40%), 200(40%), 30(40%), 20(40%), 500(10%), try(50%)
    // Normalize: total = 40+40+40+40+10+50 = 220
    const probabilities = [40/220, 40/220, 40/220, 40/220, 10/220, 50/220];

    let isSpinning = false;

    spinBtn.addEventListener('click', function() {
        if (isSpinning) return;
        if (currentBalance < 10) {
            resultDiv.textContent = 'Insufficient coins!';
            return;
        }

        // Deduct 10 coins
        currentBalance -= 10;
        balanceSpan.textContent = currentBalance.toLocaleString();
        localStorage.setItem('coinBalance', currentBalance);

        isSpinning = true;
        spinBtn.disabled = true;
        resultDiv.textContent = 'Spinning...';

        // Randomly select result based on probability
        const rand = Math.random();
        let cumulative = 0;
        let selectedIndex = 0;
        for (let i = 0; i < probabilities.length; i++) {
            cumulative += probabilities[i];
            if (rand < cumulative) {
                selectedIndex = i;
                break;
            }
        }
        const result = segments[selectedIndex];

        // Calculate rotation to land on selected segment
        // Each segment is 60 degrees, we want the pointer to point to the middle of the segment
        // Pointer is at top (270 degrees or -90 deg relative to wheel)
        // Target rotation so that segment's middle aligns with pointer
        const segmentAngle = 60; // degrees
        const targetSegmentMiddle = (selectedIndex * segmentAngle) + (segmentAngle / 2);
        // We need: (targetSegmentMiddle + rotation) % 360 = 270 (pointer direction)
        // => rotation = (270 - targetSegmentMiddle) % 360
        let targetRotation = (270 - targetSegmentMiddle + 360) % 360;
        // Add multiple full spins for effect
        targetRotation += 360 * 5; // 5 full spins

        // Apply rotation
        wheel.style.transition = 'transform 3s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
        wheel.style.transform = `rotate(${targetRotation}deg)`;

        // After animation
        setTimeout(() => {
            isSpinning = false;
            spinBtn.disabled = false;

            if (result.type === 'try') {
                tryModal.classList.add('show');
                resultDiv.textContent = 'Try Again!';
            } else {
                winAmountSpan.textContent = `+${result.value} coins`;
                winModal.classList.add('show');
                currentBalance += result.value;
                balanceSpan.textContent = currentBalance.toLocaleString();
                localStorage.setItem('coinBalance', currentBalance);
                resultDiv.textContent = `You won ${result.value} coins!`;
            }

            // Reset wheel position for next spin (but keep the final look)
            setTimeout(() => {
                wheel.style.transition = 'none';
                wheel.style.transform = `rotate(${targetRotation % 360}deg)`;
            }, 3000);
        }, 3000);
    });

    // Modal buttons
    document.getElementById('claimWinBtn').addEventListener('click', function() {
        winModal.classList.remove('show');
        window.location.href = '../game/index.html';
    });

    document.getElementById('tryAgainBtn').addEventListener('click', function() {
        tryModal.classList.remove('show');
        window.location.href = '../game/index.html';
    });
});