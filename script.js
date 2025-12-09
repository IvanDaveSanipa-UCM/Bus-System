// Data storage
let users = [
    { username: 'admin', password: 'admin123', role: 'admin', email: 'admin@bus.com', phone: '09123456789', paymentMethods: [], favoriteRoutes: [] },
    { username: 'passenger1', password: 'pass123', role: 'passenger', email: 'passenger1@bus.com', phone: '09234567890', paymentMethods: [], favoriteRoutes: [] },
    { username: 'operator1', password: 'oper123', role: 'operator', email: 'operator1@bus.com', phone: '09456789012', paymentMethods: [], favoriteRoutes: [] }
];

let busSchedules = [
    { id: 1, route: 'Cebu to Daan Bantayan', departure: '06:00', price: 180, totalSeats: 40, bookedSeats: [] },
    { id: 2, route: 'Daan Bantayan to Cebu', departure: '14:00', price: 180, totalSeats: 40, bookedSeats: [] },
    { id: 3, route: 'Cebu to Santander', departure: '07:00', price: 165, totalSeats: 40, bookedSeats: [] },
    { id: 4, route: 'Santander to Cebu', departure: '13:00', price: 165, totalSeats: 40, bookedSeats: [] },
    { id: 5, route: 'Cebu to Lapu-Lapu', departure: '08:00', price: 25, totalSeats: 40, bookedSeats: [] },
    { id: 6, route: 'Lapu-Lapu to Cebu', departure: '16:00', price: 25, totalSeats: 40, bookedSeats: [] },
    { id: 7, route: 'Cebu to Balamban', departure: '09:00', price: 70, totalSeats: 40, bookedSeats: [] },
    { id: 8, route: 'Balamban to Cebu', departure: '15:00', price: 70, totalSeats: 40, bookedSeats: [] }
];

let bookings = [];
let currentUser = null;
let selectedBus = null;
let selectedSeats = [];

// Initialize
function init() {
    loadBusRoutes();
    loadSchedule();
}

// Login
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const userType = document.getElementById('userType').value;

    const user = users.find(u => u.username === username && u.password === password && u.role === userType);

    if (user) {
        currentUser = user;
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('mainSection').style.display = 'block';
        document.getElementById('currentUser').textContent = user.username;
        document.getElementById('currentRole').textContent = user.role;
        
        if (user.role === 'admin' || user.role === 'operator') {
            document.getElementById('adminTab').style.display = 'block';
        }
        
        updatePaymentDropdown();
        loadMyBookings();
        updateAdminStats();
        showMessage('loginMessage', 'Login successful!', 'success');
    } else {
        showMessage('loginMessage', 'Invalid credentials or user type!', 'danger');
    }
}

// Register
function register() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const userType = document.getElementById('userType').value;

    if (!username || !password) {
        showMessage('loginMessage', 'Please fill all fields!', 'danger');
        return;
    }

    if (users.find(u => u.username === username)) {
        showMessage('loginMessage', 'Username already exists!', 'danger');
        return;
    }

    users.push({ 
        username, 
        password, 
        role: userType, 
        email: '', 
        phone: '', 
        paymentMethods: [], 
        favoriteRoutes: [] 
    });
    
    alert('✅ You are successfully registered!\n\nPlease login with your credentials.');
    showMessage('loginMessage', 'Registration successful! Please login.', 'success');
    document.getElementById('password').value = '';
}

// Logout
function logout() {
    currentUser = null;
    selectedBus = null;
    selectedSeats = [];
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('mainSection').style.display = 'none';
    document.getElementById('adminTab').style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// Show section
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    
    document.getElementById(section + 'Section').classList.add('active');
    event.target.classList.add('active');

    if (section === 'myBookings') loadMyBookings();
    if (section === 'schedule') loadSchedule();
    if (section === 'settings') loadUserSettings();
    if (section === 'admin') {
        updateAdminStats();
        loadBusScheduleTable();
        loadAllBookings();
    }
}

// Load bus routes
function loadBusRoutes() {
    const select = document.getElementById('busRoute');
    select.innerHTML = '<option value="">-- Select Route --</option>';
    busSchedules.forEach(bus => {
        select.innerHTML += `<option value="${bus.id}">${bus.route} - ${bus.departure} (₱${bus.price})</option>`;
    });
}

// Load bus details
function loadBusDetails() {
    const busId = parseInt(document.getElementById('busRoute').value);
    if (!busId) {
        document.getElementById('busDetailsSection').style.display = 'none';
        return;
    }

    selectedBus = busSchedules.find(b => b.id === busId);
    selectedSeats = [];
    
    document.getElementById('selectedRoute').textContent = selectedBus.route;
    document.getElementById('selectedDeparture').textContent = selectedBus.departure;
    document.getElementById('selectedPrice').textContent = selectedBus.price;
    document.getElementById('availableSeats').textContent = selectedBus.totalSeats - selectedBus.bookedSeats.length;
    
    renderSeatMap();
    updateBookingSummary();
    document.getElementById('busDetailsSection').style.display = 'block';
}

// Render seat map
function renderSeatMap() {
    const seatMap = document.getElementById('seatMap');
    seatMap.innerHTML = '';
    
    for (let i = 1; i <= selectedBus.totalSeats; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        seat.textContent = i;
        
        if (selectedBus.bookedSeats.includes(i)) {
            seat.classList.add('booked');
        } else {
            seat.onclick = () => toggleSeat(i);
        }
        
        seatMap.appendChild(seat);
    }
}

// Toggle seat selection
function toggleSeat(seatNumber) {
    const index = selectedSeats.indexOf(seatNumber);
    if (index > -1) {
        selectedSeats.splice(index, 1);
    } else {
        selectedSeats.push(seatNumber);
    }
    
    renderSeatMap();
    
    document.querySelectorAll('.seat').forEach(seat => {
        if (selectedSeats.includes(parseInt(seat.textContent)) && !seat.classList.contains('booked')) {
            seat.classList.add('selected');
        }
    });
    
    updateBookingSummary();
}

// Update booking summary
function updateBookingSummary() {
    document.getElementById('selectedSeatsDisplay').textContent = 
        selectedSeats.length > 0 ? selectedSeats.sort((a,b) => a-b).join(', ') : 'None';
    document.getElementById('totalPrice').textContent = selectedSeats.length * selectedBus.price;
}

// Confirm booking
function confirmBooking() {
    if (!currentUser) {
        alert('Please login first!');
        return;
    }

    if (selectedSeats.length === 0) {
        alert('Please select at least one seat!');
        return;
    }

    const paymentMethod = document.getElementById('paymentMethod').value;
    if (!paymentMethod) {
        alert('Please select a payment method!');
        return;
    }

    const booking = {
        id: bookings.length + 1,
        username: currentUser.username,
        busId: selectedBus.id,
        route: selectedBus.route,
        departure: selectedBus.departure,
        seats: [...selectedSeats],
        totalPrice: selectedSeats.length * selectedBus.price,
        paymentMethod: paymentMethod,
        date: new Date().toLocaleString()
    };

    bookings.push(booking);
    selectedBus.bookedSeats.push(...selectedSeats);
    
    alert(`Booking confirmed!\nBooking ID: ${booking.id}\nSeats: ${selectedSeats.join(', ')}\nPayment: ${paymentMethod}\nTotal: ₱${booking.totalPrice}`);
    
    selectedSeats = [];
    loadBusDetails();
    updateAdminStats();
}

// Load my bookings
function loadMyBookings() {
    const myBookings = bookings.filter(b => b.username === currentUser.username);
    const container = document.getElementById('bookingsList');
    
    if (myBookings.length === 0) {
        container.innerHTML = '<p>No bookings yet.</p>';
        return;
    }

    let html = '<table><thead><tr><th>Booking ID</th><th>Route</th><th>Departure</th><th>Seats</th><th>Price</th><th>Payment</th><th>Date</th><th>Action</th></tr></thead><tbody>';
    
    myBookings.forEach(booking => {
        html += `<tr>
                <td>${booking.id}</td>
                <td>${booking.route}</td>
                <td>${booking.departure}</td>
                <td>${booking.seats.join(', ')}</td>
                <td>₱${booking.totalPrice}</td>
                <td>${booking.paymentMethod}</td>
                <td>${booking.date}</td>
                <td><button class="btn btn-danger" onclick="cancelBooking(${booking.id})">Cancel</button></td>
            </tr>`;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Cancel booking
function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    const booking = bookings.find(b => b.id === bookingId);
    const bus = busSchedules.find(b => b.id === booking.busId);
    
    bus.bookedSeats = bus.bookedSeats.filter(seat => !booking.seats.includes(seat));
    bookings = bookings.filter(b => b.id !== bookingId);
    
    loadMyBookings();
    updateAdminStats();
    alert('Booking cancelled successfully!');
}

// Load schedule
function loadSchedule() {
    const container = document.getElementById('scheduleList');
    container.innerHTML = '';
    
    busSchedules.forEach(bus => {
        const isFavorite = currentUser.favoriteRoutes.includes(bus.id);
        container.innerHTML += `
            <div class="bus-card">
                <h3>${bus.route}</h3>
                <div class="bus-info"><strong>Departure:</strong> ${bus.departure}</div>
                <div class="bus-info"><strong>Price:</strong> ₱${bus.price}</div>
                <div class="bus-info"><strong>Available Seats:</strong> ${bus.totalSeats - bus.bookedSeats.length}/${bus.totalSeats}</div>
                <button class="btn ${isFavorite ? 'btn-danger' : 'btn-primary'}" onclick="toggleFavorite(${bus.id})" style="margin-top: 10px; width: 100%;">
                    ${isFavorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
                </button>
            </div>
        `;
    });
}

// Toggle favorite route
function toggleFavorite(busId) {
    const index = currentUser.favoriteRoutes.indexOf(busId);
    if (index > -1) {
        currentUser.favoriteRoutes.splice(index, 1);
    } else {
        currentUser.favoriteRoutes.push(busId);
    }
    loadSchedule();
}

// Load user settings
function loadUserSettings() {
    const settingsDiv = document.getElementById('settingsContent');
    
    let html = `
        <h3>Profile Information</h3>
        <div class="form-group">
            <label>Username</label>
            <input type="text" value="${currentUser.username}" disabled>
        </div>
        <div class="form-group">
            <label>Email</label>
            <input type="email" id="settingsEmail" placeholder="Enter email" value="${currentUser.email || ''}">
        </div>
        <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" id="settingsPhone" placeholder="Enter phone number" value="${currentUser.phone || ''}">
        </div>
        
        <h3 style="margin-top: 30px;">Change Password</h3>
        <div class="form-group">
            <label>Current Password</label>
            <input type="password" id="currentPassword" placeholder="Enter current password">
        </div>
        <div class="form-group">
            <label>New Password</label>
            <input type="password" id="newPassword" placeholder="Enter new password">
        </div>
        <div class="form-group">
            <label>Confirm New Password</label>
            <input type="password" id="confirmPassword" placeholder="Confirm new password">
        </div>
        <button class="btn btn-primary" onclick="updateProfileAndPassword()">Save Changes</button>
        
        <h3 style="margin-top: 30px;">Payment Methods</h3>
        <div id="paymentMethodsList"></div>
        
        <h3 style="margin-top: 20px;">Add New Payment Method</h3>
        <div class="form-group">
            <label>Payment Type</label>
            <select id="paymentType">
                <option value="">-- Select Payment Type --</option>
                <option value="GCash">GCash</option>
                <option value="PayMaya">PayMaya</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
            </select>
        </div>
        <div class="form-group">
            <label>Account/Card Number</label>
            <input type="text" id="paymentNumber" placeholder="Enter account/card number">
        </div>
        <div class="form-group">
            <label>Account Name</label>
            <input type="text" id="paymentName" placeholder="Enter account name">
        </div>
        <button class="btn btn-success" onclick="addPaymentMethod()" style="width: 100%;">Add Payment Method</button>
        
        <h3 style="margin-top: 30px;">Favorite Routes</h3>
        <div id="favoriteRoutesList"></div>
    `;
    
    settingsDiv.innerHTML = html;
    loadPaymentMethods();
    loadFavoriteRoutes();
}

// Load payment methods
function loadPaymentMethods() {
    const container = document.getElementById('paymentMethodsList');
    
    if (currentUser.paymentMethods.length === 0) {
        container.innerHTML = '<p>No payment methods saved.</p>';
        return;
    }
    
    let html = '<table style="width: 100%; margin-top: 10px;"><tr><th>Type</th><th>Number</th><th>Name</th><th>Action</th></tr>';
    currentUser.paymentMethods.forEach((method, index) => {
        const maskedNumber = method.number.slice(-4).padStart(method.number.length, '*');
        html += `<tr>
            <td>${method.type}</td>
            <td>${maskedNumber}</td>
            <td>${method.name}</td>
            <td><button class="btn btn-danger" onclick="deletePaymentMethod(${index})">Delete</button></td>
        </tr>`;
    });
    html += '</table>';
    container.innerHTML = html;
}

// Add payment method
function addPaymentMethod() {
    const type = document.getElementById('paymentType').value;
    const number = document.getElementById('paymentNumber').value;
    const name = document.getElementById('paymentName').value;
    
    if (!type || !number || !name) {
        alert('Please fill all fields!');
        return;
    }
    
    currentUser.paymentMethods.push({ type, number, name });
    
    document.getElementById('paymentType').value = '';
    document.getElementById('paymentNumber').value = '';
    document.getElementById('paymentName').value = '';
    
    loadPaymentMethods();
    updatePaymentDropdown();
    alert('Payment method added successfully!');
}

// Delete payment method
function deletePaymentMethod(index) {
    if (confirm('Are you sure you want to delete this payment method?')) {
        currentUser.paymentMethods.splice(index, 1);
        loadPaymentMethods();
        updatePaymentDropdown();
        alert('Payment method deleted!');
    }
}

// Load favorite routes
function loadFavoriteRoutes() {
    const container = document.getElementById('favoriteRoutesList');
    
    const favorites = busSchedules.filter(bus => currentUser.favoriteRoutes.includes(bus.id));
    
    if (favorites.length === 0) {
        container.innerHTML = '<p>No favorite routes yet. Add routes from the Bus Schedule page.</p>';
        return;
    }
    
    let html = '';
    favorites.forEach(route => {
        html += `<div class="bus-card">
            <h4>${route.route}</h4>
            <div class="bus-info"><strong>Departure:</strong> ${route.departure}</div>
            <div class="bus-info"><strong>Price:</strong> ₱${route.price}</div>
        </div>`;
    });
    container.innerHTML = html;
}

// Update payment dropdown
function updatePaymentDropdown() {
    const select = document.getElementById('paymentMethod');
    select.innerHTML = '<option value="">-- Select Payment Method --</option>';
    select.innerHTML += '<option value="Cash">💵 Cash (Pay on Bus)</option>';
    
    currentUser.paymentMethods.forEach(method => {
        const maskedNumber = method.number.slice(-4).padStart(method.number.length, '*');
        select.innerHTML += `<option value="${method.type} (${maskedNumber})">${method.type} - ${method.name}</option>`;
    });
}

// Update profile and password
function updateProfileAndPassword() {
    const email = document.getElementById('settingsEmail').value;
    const phone = document.getElementById('settingsPhone').value;
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (currentPassword && (newPassword || confirmPassword)) {
        if (currentPassword !== currentUser.password) {
            alert('Current password is incorrect!');
            return;
        }
        
        if (!newPassword || !confirmPassword) {
            alert('Please enter and confirm new password!');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        
        currentUser.password = newPassword;
    }
    
    currentUser.email = email;
    currentUser.phone = phone;
    
    alert('Profile updated successfully!');
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

// Add bus schedule
function addBusSchedule() {
    if (currentUser.role !== 'admin' && currentUser.role !== 'operator') {
        alert('Only admin and operator can add bus schedules!');
        return;
    }

    const route = document.getElementById('newRoute').value;
    const departure = document.getElementById('newDeparture').value;
    const price = parseInt(document.getElementById('newPrice').value);
    const seats = parseInt(document.getElementById('newSeats').value);

    if (!route || !departure || !price || !seats) {
        alert('Please fill all fields!');
        return;
    }

    const newBus = {
        id: busSchedules.length + 1,
        route,
        departure,
        price,
        totalSeats: seats,
        bookedSeats: []
    };

    busSchedules.push(newBus);
    loadBusRoutes();
    loadSchedule();
    
    document.getElementById('newRoute').value = '';
    document.getElementById('newDeparture').value = '';
    document.getElementById('newPrice').value = '';
    document.getElementById('newSeats').value = '40';
    
    alert('Bus schedule added successfully!');
}

// Update admin stats
function updateAdminStats() {
    document.getElementById('totalBookings').textContent = bookings.length;
    document.getElementById('totalRevenue').textContent = '₱' + bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    document.getElementById('totalPassengers').textContent = new Set(bookings.map(b => b.username)).size;
    
    // Show delete column only for admin
    const deleteColumn = document.getElementById('adminDeleteColumn');
    if (currentUser.role === 'admin') {
        deleteColumn.style.display = 'table-cell';
    } else {
        deleteColumn.style.display = 'none';
    }
}

// Load all bookings
function loadAllBookings() {
    const tbody = document.getElementById('allBookingsBody');
    tbody.innerHTML = '';
    
    bookings.forEach(booking => {
        tbody.innerHTML += `<tr>
                <td>${booking.id}</td>
                <td>${booking.username}</td>
                <td>${booking.route}</td>
                <td>${booking.departure}</td>
                <td>${booking.seats.join(', ')}</td>
                <td>₱${booking.totalPrice}</td>
                <td>${booking.date}</td>
                ${currentUser.role === 'admin' ? `<td><button class="btn btn-danger" onclick="deleteBooking(${booking.id})">Delete</button></td>` : ''}
            </tr>`;
    });
}

// Delete booking (Admin only)
function deleteBooking(bookingId) {
    if (currentUser.role !== 'admin') {
        alert('Only admins can delete bookings!');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this booking?')) return;
    
    const booking = bookings.find(b => b.id === bookingId);
    const bus = busSchedules.find(b => b.id === booking.busId);
    
    bus.bookedSeats = bus.bookedSeats.filter(seat => !booking.seats.includes(seat));
    bookings = bookings.filter(b => b.id !== bookingId);
    
    loadAllBookings();
    updateAdminStats();
    alert('Booking deleted successfully!');
}

// Load bus schedule table (Admin only)
function loadBusScheduleTable() {
    if (currentUser.role !== 'admin') return;
    
    const tbody = document.getElementById('busScheduleBody');
    tbody.innerHTML = '';
    
    busSchedules.forEach(bus => {
        tbody.innerHTML += `<tr>
                <td>${bus.route}</td>
                <td>${bus.departure}</td>
                <td>₱${bus.price}</td>
                <td>${bus.totalSeats}</td>
                <td>${bus.bookedSeats.length}</td>
                <td>
                    <button class="btn btn-primary" onclick="editBusSchedule(${bus.id})" style="margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteBusSchedule(${bus.id})">Delete</button>
                </td>
            </tr>`;
    });
}

// Edit bus schedule
function editBusSchedule(busId) {
    if (currentUser.role !== 'admin') {
        alert('Only admins can edit bus schedules!');
        return;
    }
    
    const bus = busSchedules.find(b => b.id === busId);
    
    const newRoute = prompt('Enter new route name:', bus.route);
    if (newRoute === null) return;
    
    const newDeparture = prompt('Enter new departure time (HH:MM):', bus.departure);
    if (newDeparture === null) return;
    
    const newPrice = prompt('Enter new price (₱):', bus.price);
    if (newPrice === null) return;
    
    const newSeats = prompt('Enter new total seats:', bus.totalSeats);
    if (newSeats === null) return;
    
    bus.route = newRoute;
    bus.departure = newDeparture;
    bus.price = parseInt(newPrice);
    bus.totalSeats = parseInt(newSeats);
    
    loadBusScheduleTable();
    loadBusRoutes();
    loadSchedule();
    alert('Bus schedule updated successfully!');
}

// Delete bus schedule
function deleteBusSchedule(busId) {
    if (currentUser.role !== 'admin') {
        alert('Only admins can delete bus schedules!');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this bus schedule? All associated bookings will be affected.')) return;
    
    busSchedules = busSchedules.filter(b => b.id !== busId);
    
    loadBusScheduleTable();
    loadBusRoutes();
    loadSchedule();
    alert('Bus schedule deleted successfully!');
}

// Show message
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => element.innerHTML = '', 3000);
}

// Initialize on load
init();