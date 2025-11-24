// mlbb.js - JavaScript untuk halaman top up Mobile Legends

let currentPurchaseData = null;

// Update user interface berdasarkan status login
function updateUserInterface() {
    const userActions = document.getElementById('userActions');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (currentUser) {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const avatar = userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=ff5722&color=fff&size=35`;
        
        userActions.innerHTML = `
            <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
                <img src="${avatar}" alt="Avatar" style="width: 35px; height: 35px; border-radius: 50%; object-fit: cover; border: 2px solid white;">
                <span style="color: white; font-weight: 500;">${currentUser.name}</span>
                <a href="home.html" class="btn btn-outline">Kembali</a>
            </div>
        `;
    } else {
        userActions.innerHTML = `
            <button class="btn btn-outline" onclick="window.location.href='login.html'">Masuk</button>
            <button class="btn btn-primary" onclick="window.location.href='login.html'">Daftar</button>
        `;
    }
}

// Payment method selection
function initializePaymentMethods() {
    document.querySelectorAll('.payment-method').forEach(method => {
        method.addEventListener('click', function() {
            document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Buy button functionality
function initializeBuyButtons() {
    document.querySelectorAll('.btn-buy').forEach(button => {
        button.addEventListener('click', function() {
            const amount = this.getAttribute('data-amount');
            const price = this.getAttribute('data-price');
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
            
            if (!currentUser) {
                alert('Silakan login terlebih dahulu untuk melakukan top up!');
                window.location.href = 'login.html';
                return;
            }
            
            // Tampilkan modal pembayaran
            showPaymentModal(amount, price);
        });
    });
}

// Show payment modal
function showPaymentModal(amount, price) {
    const modal = document.getElementById('paymentModal');
    const itemName = amount === 'weekly' ? 'Weekly Diamond Pass' : `${amount} Diamonds`;
    const diamondAmount = amount === 'weekly' ? '70 Diamonds + Bonus' : `${amount} Diamonds`;
    
    // Simpan data pembelian saat ini
    currentPurchaseData = {
        item: itemName,
        price: price,
        diamondAmount: diamondAmount,
        amount: amount
    };
    
    // Update modal content
    document.getElementById('modalItem').textContent = itemName;
    document.getElementById('modalDiamondAmount').textContent = diamondAmount;
    document.getElementById('modalTotalPrice').textContent = `Rp ${parseInt(price).toLocaleString('id-ID')}`;
    
    // Reset form
    document.getElementById('paymentForm').reset();
    document.getElementById('payButton').disabled = false;
    document.getElementById('payButton').innerHTML = '<i class="fas fa-lock"></i> BAYAR SEKARANG';
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    currentPurchaseData = null;
}

// Initialize payment method selection in modal
function initializeModalPaymentMethods() {
    // Payment method selection
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
            
            const method = this.getAttribute('data-method');
            updatePaymentMethodDetails(method);
        });
    });
    
    // E-wallet and bank selection change
    document.getElementById('ewalletSelect').addEventListener('change', updatePaymentSummary);
    document.getElementById('bankSelect').addEventListener('change', updatePaymentSummary);
}

// Update payment method details
function updatePaymentMethodDetails(method) {
    const ewalletMethods = document.getElementById('ewalletMethods');
    const bankMethods = document.getElementById('bankMethods');
    
    ewalletMethods.style.display = 'none';
    bankMethods.style.display = 'none';
    
    if (method === 'ewallet') {
        ewalletMethods.style.display = 'block';
    } else if (method === 'bank') {
        bankMethods.style.display = 'block';
    }
    
    updatePaymentSummary();
}

// Update payment summary
function updatePaymentSummary() {
    // You can add dynamic payment summary updates here if needed
}

// Process payment form submission
function initializePaymentForm() {
    document.getElementById('paymentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const payButton = document.getElementById('payButton');
        payButton.disabled = true;
        payButton.innerHTML = '<div class="loading-spinner"></div> Memproses Pembayaran...';
        
        // Simulate payment processing
        setTimeout(() => {
            processPayment();
        }, 2000);
    });
}

// Process payment
function processPayment() {
    if (!currentPurchaseData) {
        alert('Data pembelian tidak valid!');
        return;
    }
    
    
    const formData = {
        playerId: document.getElementById('playerId').value,
        playerServer: document.getElementById('playerServer').value,
        phoneNumber: document.getElementById('phoneNumber').value,
        email: document.getElementById('email').value,
        paymentMethod: document.querySelector('.payment-option.selected').getAttribute('data-method'),
        paymentDetail: getPaymentDetail()
    };
    
    // Validate required fields
    if (!formData.playerId || !formData.playerServer || !formData.phoneNumber) {
        alert('Harap lengkapi semua field yang wajib diisi!');
        document.getElementById('payButton').disabled = false;
        document.getElementById('payButton').innerHTML = '<i class="fas fa-lock"></i> BAYAR SEKARANG';
        return;
    }
    
    // Process purchase
    processPurchase(
        currentPurchaseData.item,
        currentPurchaseData.price,
        currentPurchaseData.diamondAmount,
        formData
    );
    
    // Show success message
    showPaymentSuccess();
}

// Get payment detail based on selected method
function getPaymentDetail() {
    const method = document.querySelector('.payment-option.selected').getAttribute('data-method');
    
    if (method === 'ewallet') {
        return document.getElementById('ewalletSelect').value;
    } else if (method === 'bank') {
        return document.getElementById('bankSelect').value;
    }
    
    return method;
}

// Process purchase dan simpan ke localStorage
function processPurchase(item, price, diamondAmount, formData) {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Format tanggal untuk riwayat
    const now = new Date();
    const formattedDate = now.toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
    
    // Update purchase history
    if (!userData.purchaseHistory) {
        userData.purchaseHistory = [];
    }
    
    // Tambahkan transaksi baru ke riwayat
    const newPurchase = {
        game: "Mobile Legends",
        item: item,
        diamondAmount: diamondAmount,
        amount: `Rp ${parseInt(price).toLocaleString('id-ID')}`,
        date: formattedDate,
        timestamp: now.getTime(), // Untuk sorting
        playerId: formData.playerId,
        server: formData.playerServer,
        paymentMethod: formData.paymentMethod
    };
    
    userData.purchaseHistory.unshift(newPurchase);
    
    // Update total topup count
    const currentTopup = parseInt(userData.totalTopup?.replace('x', '') || 0);
    userData.totalTopup = `${currentTopup + 1}x`;
    
    // Update total spent
    const currentSpent = parseInt(userData.totalSpent?.replace(/\D/g, '') || 0);
    const newSpent = currentSpent + parseInt(price);
    userData.totalSpent = `Rp ${newSpent.toLocaleString('id-ID')}`;
    
    // Update loyalty points (1 point per Rp 100)
    const currentPoints = parseInt(userData.loyaltyPoints?.replace(' pts', '') || 0);
    const pointsEarned = Math.floor(parseInt(price) / 100);
    userData.loyaltyPoints = `${currentPoints + pointsEarned} pts`;
    
    // Update badges berdasarkan aktivitas
    updateUserBadges(userData);
    
    // Simpan ke localStorage
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // Simpan detail transaksi terakhir
    localStorage.setItem('lastTransaction', JSON.stringify({
        ...newPurchase,
        formData: formData
    }));
}

// Update user badges berdasarkan aktivitas
function updateUserBadges(userData) {
    if (!userData.badges) {
        userData.badges = [];
    }
    
    const totalTopup = parseInt(userData.totalTopup?.replace('x', '') || 0);
    const totalSpent = parseInt(userData.totalSpent?.replace(/\D/g, '') || 0);
    
    // First Buy badge
    if (totalTopup >= 1 && !userData.badges.includes('First Buy')) {
        userData.badges.push('First Buy');
    }
    
    // Gamer badge (setelah 5 top up)
    if (totalTopup >= 5 && !userData.badges.includes('Gamer')) {
        userData.badges.push('Gamer');
    }
    
    // VIP badge (setelah menghabiskan Rp 100.000)
    if (totalSpent >= 100000 && !userData.badges.includes('VIP')) {
        userData.badges.push('VIP');
    }
}

// Show payment success
function showPaymentSuccess() {
    const modalBody = document.querySelector('.modal-body');
    modalBody.innerHTML = `
        <div class="success-message">
            <i class="fas fa-check-circle"></i>
            <h3 style="color: #28a745; margin-bottom: 10px;">Pembayaran Berhasil!</h3>
            <p>${currentPurchaseData.item} telah berhasil ditambahkan ke akun Mobile Legends Anda.</p>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: left;">
                <div><strong>Item:</strong> ${currentPurchaseData.item}</div>
                <div><strong>Total:</strong> ${currentPurchaseData.diamondAmount}</div>
                <div><strong>Harga:</strong> Rp ${parseInt(currentPurchaseData.price).toLocaleString('id-ID')}</div>
            </div>
            <button class="btn-pay" onclick="closePaymentModal()" style="background: #28a745;">
                <i class="fas fa-check"></i> OKE
            </button>
        </div>
    `;
    
    // Show success notification
    showSuccessNotification(currentPurchaseData.item, currentPurchaseData.price);
}

// Show success notification
function showSuccessNotification(item, price) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-check-circle" style="font-size: 1.2rem;"></i>
            <div>
                <strong>Top Up Berhasil!</strong>
                <div style="font-size: 0.9rem; opacity: 0.9;">${item} - Rp ${parseInt(price).toLocaleString('id-ID')}</div>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Weekly pass timer
function updatePassTimer() {
    const now = new Date();
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const diff = endOfDay - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    const timerElement = document.getElementById('passTimer');
    if (timerElement) {
        timerElement.textContent = `${hours}h ${minutes}m ${seconds}s`;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateUserInterface();
    initializeRadioButtons();
    initializeQuickAmounts();
    initializeCustomAmount();
    initializeCompactPaymentMethods(); // Ganti dengan yang baru
    initializeContinueButton();
    updatePriceCalculation();

    
    // Close modal events
    document.getElementById('closeModal').addEventListener('click', closePaymentModal);
    document.getElementById('paymentModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closePaymentModal();
        }
    });
    
    // Escape key to close modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closePaymentModal();
        }
    });
});

// Initialize compact payment methods
function initializeCompactPaymentMethods() {
    document.querySelectorAll('.payment-method-compact').forEach(method => {
        method.addEventListener('click', function() {
            document.querySelectorAll('.payment-method-compact').forEach(m => m.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Process payment with loading animation
function initializeContinueButton() {
    document.getElementById('continueButton').addEventListener('click', function() {
        const username = document.getElementById('robloxUsername').value;
        const selectedPayment = document.querySelector('.payment-method-compact.active');
        const paymentMethod = selectedPayment ? selectedPayment.getAttribute('data-method') : 'gopay';
        
        if (!username) {
            alert('Harap masukkan username Roblox!');
            return;
        }
        
        if (currentRobuxAmount <= 0) {
            alert('Harap pilih jumlah Robux yang ingin dibeli!');
            return;
        }
        
        // Show loading animation
        const continueButton = this;
        const originalText = continueButton.innerHTML;
        continueButton.innerHTML = '<div class="loading-spinner"></div> Memproses...';
        continueButton.classList.add('btn-loading');
        continueButton.disabled = true;
        
        const basePrice = currentRobuxAmount * robuxPrice;
        const totalPrice = basePrice + serviceFee;
        
        // Simulate payment processing
        setTimeout(() => {
            // Simpan data ke localStorage
            const userData = JSON.parse(localStorage.getItem('userData') || '{}');
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            
            if (!userData.purchaseHistory) {
                userData.purchaseHistory = [];
            }
            
            const newPurchase = {
                game: "Roblox",
                item: `${currentRobuxAmount} Robux`,
                amount: `Rp ${totalPrice.toLocaleString('id-ID')}`,
                username: username,
                paymentMethod: getPaymentMethodName(paymentMethod),
                date: new Date().toLocaleDateString('id-ID', { 
                    day: 'numeric', 
                    month: 'short', 
                    year: 'numeric' 
                }),
                timestamp: new Date().getTime()
            };
            
            userData.purchaseHistory.unshift(newPurchase);
            
            // Update stats
            const currentTopup = parseInt(userData.totalTopup?.replace('x', '') || 0);
            userData.totalTopup = `${currentTopup + 1}x`;
            
            const currentSpent = parseInt(userData.totalSpent?.replace(/\D/g, '') || 0);
            const newSpent = currentSpent + totalPrice;
            userData.totalSpent = `Rp ${newSpent.toLocaleString('id-ID')}`;
            
            const currentPoints = parseInt(userData.loyaltyPoints?.replace(' pts', '') || 0);
            const pointsEarned = Math.floor(totalPrice / 100);
            userData.loyaltyPoints = `${currentPoints + pointsEarned} pts`;
            
            localStorage.setItem('userData', JSON.stringify(userData));
            
            // Show success message
            alert(`Pembelian berhasil!\n${currentRobuxAmount} Robux telah diproses untuk akun: ${username}\nMetode: ${getPaymentMethodName(paymentMethod)}\nTotal: Rp ${totalPrice.toLocaleString('id-ID')}`);
            
            // Reset button
            continueButton.innerHTML = originalText;
            continueButton.classList.remove('btn-loading');
            continueButton.disabled = false;
            
            // Reset form
            document.querySelectorAll('.quick-amount').forEach(btn => btn.classList.remove('active'));
            document.getElementById('customAmount').value = '';
            currentRobuxAmount = 0;
            updatePriceCalculation();
            
        }, 2000); // Simulate 2 second processing time
    });
}

// Helper function to get payment method name
function getPaymentMethodName(method) {
    const methods = {
        'gopay': 'GoPay',
        'ovo': 'OVO',
        'dana': 'DANA',
        'bank': 'Transfer Bank',
        'qris': 'QRIS',
        'virtual': 'Virtual Account'
    };
    return methods[method] || 'GoPay';
}

