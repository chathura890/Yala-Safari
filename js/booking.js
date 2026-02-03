// Booking Page JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    initializeBookingForm();
    initializePriceCalculator();
    setupFormValidation();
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
    
    // Add calculated price
    bookingData.estimatedPrice = calculatePrice();
    
    // Show loading state
    const submitBtn = document.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Show success message
        showNotification('Booking request submitted successfully! We will contact you within 2 hours to confirm your booking.', 'success');
        
        // Optional: Reset form
        // document.getElementById('bookingForm').reset();
        // updateSummary();
        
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