// Booking Page JavaScript Functionality

// Store bookings in localStorage
let bookings = JSON.parse(localStorage.getItem('yalaBookings')) || [];

document.addEventListener('DOMContentLoaded', function() {
    initializeBookingForm();
    initializePriceCalculator();
    setupFormValidation();
    loadBookingHistory();
    displayBookingStats();
});

// Booking Form Initialization
function initializeBookingForm() {
    const destinationSelect = document.getElementById('destination');
    const customDestination = document.getElementById('customDestination');
    
    // Show/hide custom destination field
    destinationSelect.addEventListener('change', function() {
        if (this.value === 'custom') {
            customDestination.style.display = 'block';
            customDestination.querySelector('input').required = true;
        } else {
            customDestination.style.display = 'none';
            customDestination.querySelector('input').required = false;
        }
        updateSummary();
    });

    // Add event listeners for summary updates
    const formInputs = document.querySelectorAll('#bookingForm input, #bookingForm select');
    formInputs.forEach(input => {
        input.addEventListener('change', updateSummary);
        input.addEventListener('input', updateSummary);
    });

    // Set minimum date to today
    const pickupDate = document.getElementById('pickupDate');
    const today = new Date().toISOString().split('T')[0];
    pickupDate.min = today;
}

// Price Calculator
function initializePriceCalculator() {
    const prices = {
        cab: { base: 3000, perKm: 50, perPerson: 0 },
        jeep: { base: 8000, perKm: 100, perPerson: 500 },
        van: { base: 12000, perKm: 80, perPerson: 300 },
        bus: { base: 25000, perKm: 120, perPerson: 200 }
    };

    const distances = {
        'yala-main': 15,
        'yala-palatupana': 20,
        'kataragama': 25,
        'tissamaharama': 10,
        'custom': 30 // Default for custom destinations
    };

    window.calculatePrice = function() {
        const vehicleType = document.getElementById('vehicleType').value;
        const passengers = parseInt(document.getElementById('passengers').value) || 1;
        const destination = document.getElementById('destination').value;

        if (!vehicleType || !destination) return 0;

        const vehiclePrice = prices[vehicleType];
        const distance = distances[destination] || 30;

        if (!vehiclePrice) return 0;

        const basePrice = vehiclePrice.base;
        const distancePrice = distance * vehiclePrice.perKm;
        const passengerPrice = passengers * vehiclePrice.perPerson;

        return basePrice + distancePrice + passengerPrice;
    };
}

// Update Booking Summary
function updateSummary() {
    const vehicleType = document.getElementById('vehicleType');
    const passengers = document.getElementById('passengers');
    const pickupDate = document.getElementById('pickupDate');
    const pickupTime = document.getElementById('pickupTime');
    const pickupLocation = document.getElementById('pickupLocation');
    const destination = document.getElementById('destination');
    const customDest = document.getElementById('customDest');

    // Update summary fields
    document.getElementById('summaryVehicle').textContent = 
        vehicleType.options[vehicleType.selectedIndex]?.text || 'Not selected';
    
    document.getElementById('summaryPassengers').textContent = 
        passengers.options[passengers.selectedIndex]?.text || 'Not selected';
    
    const dateTime = pickupDate.value && pickupTime.value ? 
        `${pickupDate.value} at ${pickupTime.value}` : 'Not selected';
    document.getElementById('summaryDateTime').textContent = dateTime;
    
    document.getElementById('summaryPickup').textContent = 
        pickupLocation.value || 'Not entered';
    
    let destText = 'Not selected';
    if (destination.value === 'custom' && customDest.value) {
        destText = customDest.value;
    } else if (destination.value) {
        destText = destination.options[destination.selectedIndex].text;
    }
    document.getElementById('summaryDestination').textContent = destText;

    // Update price
    const price = calculatePrice();
    document.getElementById('summaryPrice').textContent = 
        price > 0 ? `LKR ${price.toLocaleString()}` : 'LKR 0';
}

// Form Validation
function setupFormValidation() {
    const form = document.getElementById('bookingForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateBookingForm()) {
            submitBookingForm();
        }
    });
}

function validateBookingForm() {
    const requiredFields = [
        'vehicleType', 'passengers', 'pickupDate', 'pickupTime',
        'pickupLocation', 'destination', 'contactName', 'contactPhone', 'contactEmail'
    ];

    let isValid = true;
    const errors = [];

    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            isValid = false;
            errors.push(`${field.previousElementSibling.textContent} is required`);
            field.style.borderColor = '#f44336';
        } else {
            field.style.borderColor = '#e0e0e0';
        }
    });

    // Validate custom destination if selected
    const destination = document.getElementById('destination');
    const customDest = document.getElementById('customDest');
    if (destination.value === 'custom' && !customDest.value.trim()) {
        isValid = false;
        errors.push('Custom destination is required');
        customDest.style.borderColor = '#f44336';
    }

    // Validate email format
    const email = document.getElementById('contactEmail');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value && !emailRegex.test(email.value)) {
        isValid = false;
        errors.push('Please enter a valid email address');
        email.style.borderColor = '#f44336';
    }

    // Validate phone number
    const phone = document.getElementById('contactPhone');
    const phoneRegex = /^[+]?[\d\s\-()]{10,}$/;
    if (phone.value && !phoneRegex.test(phone.value)) {
        isValid = false;
        errors.push('Please enter a valid phone number');
        phone.style.borderColor = '#f44336';
    }

    if (!isValid) {
        showNotification('Please fix the following errors:\n• ' + errors.join('\n• '), 'error');
    }

    return isValid;
}

function submitBookingForm() {
    const formData = new FormData(document.getElementById('bookingForm'));
    const bookingData = Object.fromEntries(formData.entries());
    
    // Add calculated price and booking details
    bookingData.estimatedPrice = calculatePrice();
    bookingData.bookingId = 'YS-' + Date.now();
    bookingData.bookingDate = new Date().toISOString();
    bookingData.status = 'Pending';
    
    // Show loading state
    const submitBtn = document.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Save booking to localStorage
        bookings.push(bookingData);
        localStorage.setItem('yalaBookings', JSON.stringify(bookings));
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Show booking confirmation modal
        showBookingConfirmation(bookingData);
        
        // Reset form
        document.getElementById('bookingForm').reset();
        document.getElementById('customDestination').style.display = 'none';
        updateSummary();
        
        // Refresh booking history
        loadBookingHistory();
        displayBookingStats();
        
        console.log('Booking Data:', bookingData);
    }, 2000);
}

function resetForm() {
    document.getElementById('bookingForm').reset();
    document.getElementById('customDestination').style.display = 'none';
    updateSummary();
    
    // Reset border colors
    const inputs = document.querySelectorAll('#bookingForm input, #bookingForm select');
    inputs.forEach(input => {
        input.style.borderColor = '#e0e0e0';
    });
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add notification styles if not already added
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
                margin-bottom: 10px;
                animation: slideInRight 0.3s ease;
            }
            .notification-content {
                padding: 15px 20px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                gap: 10px;
                color: white;
                font-weight: 500;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            }
            .notification-success .notification-content { background: linear-gradient(135deg, #4caf50, #388e3c); }
            .notification-error .notification-content { background: linear-gradient(135deg, #f44336, #d32f2f); }
            .notification-info .notification-content { background: linear-gradient(135deg, #2196f3, #1976d2); }
            .notification-close {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                padding: 0;
                margin-left: auto;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Show Booking Confirmation Modal
function showBookingConfirmation(booking) {
    const modal = document.createElement('div');
    modal.className = 'booking-confirmation-modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="confirmation-content">
            <div class="confirmation-header">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>Booking Confirmed!</h2>
                <p>Your safari adventure is booked</p>
            </div>
            
            <div class="booking-details-card">
                <div class="booking-id">
                    <span>Booking ID:</span>
                    <strong>${booking.bookingId}</strong>
                </div>
                
                <div class="details-grid">
                    <div class="detail-item">
                        <i class="fas fa-user"></i>
                        <div>
                            <label>Name</label>
                            <span>${booking.fullName}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-envelope"></i>
                        <div>
                            <label>Email</label>
                            <span>${booking.contactEmail}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-phone"></i>
                        <div>
                            <label>Phone</label>
                            <span>${booking.contactPhone}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-car"></i>
                        <div>
                            <label>Vehicle</label>
                            <span>${getVehicleName(booking.vehicleType)}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <div>
                            <label>Destination</label>
                            <span>${getDestinationName(booking.destination, booking.customDest)}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-calendar"></i>
                        <div>
                            <label>Pickup Date</label>
                            <span>${formatDate(booking.pickupDate)}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <div>
                            <label>Pickup Time</label>
                            <span>${booking.pickupTime}</span>
                        </div>
                    </div>
                    
                    <div class="detail-item">
                        <i class="fas fa-users"></i>
                        <div>
                            <label>Passengers</label>
                            <span>${booking.passengers} person(s)</span>
                        </div>
                    </div>
                </div>
                
                <div class="price-summary">
                    <span>Estimated Price</span>
                    <strong>LKR ${booking.estimatedPrice.toLocaleString()}</strong>
                </div>
                
                ${booking.specialRequests ? `
                <div class="special-requests">
                    <label><i class="fas fa-comment-dots"></i> Special Requests</label>
                    <p>${booking.specialRequests}</p>
                </div>
                ` : ''}
            </div>
            
            <div class="confirmation-footer">
                <p><i class="fas fa-info-circle"></i> We will contact you within 2 hours to confirm your booking</p>
                <div class="action-buttons">
                    <button class="btn-secondary" onclick="printBooking('${booking.bookingId}')">
                        <i class="fas fa-print"></i> Print Details
                    </button>
                    <button class="btn-primary" onclick="closeConfirmation()">
                        <i class="fas fa-check"></i> Done
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
}

// Close confirmation modal
function closeConfirmation() {
    const modal = document.querySelector('.booking-confirmation-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

// Print booking details
function printBooking(bookingId) {
    const booking = bookings.find(b => b.bookingId === bookingId);
    if (!booking) return;
    
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(`
        <html>
        <head>
            <title>Booking Confirmation - ${bookingId}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #2E7D32; }
                .booking-info { margin: 20px 0; }
                .info-row { margin: 10px 0; padding: 10px; background: #f5f5f5; }
                .label { font-weight: bold; color: #666; }
                .price { font-size: 24px; color: #F57C00; font-weight: bold; }
            </style>
        </head>
        <body>
            <h1>Yala Safari Cab - Booking Confirmation</h1>
            <div class="booking-info">
                <div class="info-row"><span class="label">Booking ID:</span> ${booking.bookingId}</div>
                <div class="info-row"><span class="label">Name:</span> ${booking.fullName}</div>
                <div class="info-row"><span class="label">Email:</span> ${booking.contactEmail}</div>
                <div class="info-row"><span class="label">Phone:</span> ${booking.contactPhone}</div>
                <div class="info-row"><span class="label">Vehicle:</span> ${getVehicleName(booking.vehicleType)}</div>
                <div class="info-row"><span class="label">Destination:</span> ${getDestinationName(booking.destination, booking.customDest)}</div>
                <div class="info-row"><span class="label">Date:</span> ${formatDate(booking.pickupDate)}</div>
                <div class="info-row"><span class="label">Time:</span> ${booking.pickupTime}</div>
                <div class="info-row"><span class="label">Passengers:</span> ${booking.passengers}</div>
                <div class="info-row"><span class="label">Price:</span> <span class="price">LKR ${booking.estimatedPrice.toLocaleString()}</span></div>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Load and display booking history
function loadBookingHistory() {
    const historyContainer = document.getElementById('bookingHistory');
    if (!historyContainer) return;
    
    if (bookings.length === 0) {
        historyContainer.innerHTML = `
            <div class="no-bookings">
                <i class="fas fa-calendar-times"></i>
                <p>No bookings yet</p>
                <small>Your booking history will appear here</small>
            </div>
        `;
        return;
    }
    
    const sortedBookings = [...bookings].reverse();
    historyContainer.innerHTML = sortedBookings.map(booking => `
        <div class="booking-card">
            <div class="booking-card-header">
                <div class="booking-id-badge">${booking.bookingId}</div>
                <span class="status-badge status-${booking.status.toLowerCase()}">${booking.status}</span>
            </div>
            <div class="booking-card-body">
                <div class="booking-info-row">
                    <i class="fas fa-car"></i>
                    <span>${getVehicleName(booking.vehicleType)}</span>
                </div>
                <div class="booking-info-row">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${getDestinationName(booking.destination, booking.customDest)}</span>
                </div>
                <div class="booking-info-row">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(booking.pickupDate)} at ${booking.pickupTime}</span>
                </div>
                <div class="booking-info-row">
                    <i class="fas fa-users"></i>
                    <span>${booking.passengers} passenger(s)</span>
                </div>
            </div>
            <div class="booking-card-footer">
                <div class="booking-price">LKR ${booking.estimatedPrice.toLocaleString()}</div>
                <button class="view-details-btn" onclick="viewBookingDetails('${booking.bookingId}')">
                    <i class="fas fa-eye"></i> View Details
                </button>
            </div>
        </div>
    `).join('');
}

// View booking details
function viewBookingDetails(bookingId) {
    const booking = bookings.find(b => b.bookingId === bookingId);
    if (booking) {
        showBookingConfirmation(booking);
    }
}

// Display booking statistics
function displayBookingStats() {
    const statsContainer = document.getElementById('bookingStats');
    if (!statsContainer) return;
    
    const totalBookings = bookings.length;
    const totalSpent = bookings.reduce((sum, b) => sum + (parseFloat(b.estimatedPrice) || 0), 0);
    const pendingBookings = bookings.filter(b => b.status === 'Pending').length;
    
    statsContainer.innerHTML = `
        <div class="stat-card">
            <i class="fas fa-calendar-check"></i>
            <div>
                <h3>${totalBookings}</h3>
                <p>Total Bookings</p>
            </div>
        </div>
        <div class="stat-card">
            <i class="fas fa-money-bill-wave"></i>
            <div>
                <h3>LKR ${totalSpent.toLocaleString()}</h3>
                <p>Total Spent</p>
            </div>
        </div>
        <div class="stat-card">
            <i class="fas fa-clock"></i>
            <div>
                <h3>${pendingBookings}</h3>
                <p>Pending</p>
            </div>
        </div>
    `;
}

// Helper functions
function getVehicleName(type) {
    const names = {
        cab: 'Standard Cab',
        jeep: 'Safari Jeep',
        van: 'Group Van',
        bus: 'Tour Bus'
    };
    return names[type] || type;
}

function getDestinationName(dest, customDest) {
    const names = {
        'yala-main': 'Yala Main Entrance',
        'yala-palatupana': 'Yala Palatupana',
        'kataragama': 'Kataragama Temple',
        'tissamaharama': 'Tissamaharama Lake',
        'custom': customDest || 'Custom Location'
    };
    return names[dest] || dest;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}