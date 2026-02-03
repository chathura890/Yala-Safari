// Contact Page JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    initializeContactForm();
    initializeFAQ();
    setupLiveChat();
});

// Contact Form Initialization
function initializeContactForm() {
    const form = document.getElementById('contactForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateContactForm()) {
            submitContactForm();
        }
    });

    // Real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

// Form Validation
function validateContactForm() {
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'subject', 'message'];
    let isValid = true;
    const errors = [];

    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            isValid = false;
            errors.push(`${getFieldLabel(fieldId)} is required`);
            markFieldError(field);
        } else {
            clearFieldError(field);
        }
    });

    // Validate email format
    const email = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value && !emailRegex.test(email.value)) {
        isValid = false;
        errors.push('Please enter a valid email address');
        markFieldError(email);
    }

    // Validate phone number
    const phone = document.getElementById('phone');
    const phoneRegex = /^[+]?[\d\s\-()]{10,}$/;
    if (phone.value && !phoneRegex.test(phone.value)) {
        isValid = false;
        errors.push('Please enter a valid phone number');
        markFieldError(phone);
    }

    if (!isValid) {
        showNotification('Please fix the following errors:\n• ' + errors.join('\n• '), 'error');
    }

    return isValid;
}

function validateField(e) {
    const field = e.target;
    const fieldId = field.id;
    
    if (!field.value.trim() && field.required) {
        markFieldError(field);
        return false;
    }
    
    if (fieldId === 'email' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
            markFieldError(field);
            return false;
        }
    }
    
    if (fieldId === 'phone' && field.value) {
        const phoneRegex = /^[+]?[\d\s\-()]{10,}$/;
        if (!phoneRegex.test(field.value)) {
            markFieldError(field);
            return false;
        }
    }
    
    clearFieldError(field);
    return true;
}

function markFieldError(field) {
    field.style.borderColor = '#f44336';
    field.style.boxShadow = '0 0 5px rgba(244, 67, 54, 0.3)';
}

function clearFieldError(field) {
    field.style.borderColor = '#e0e0e0';
    field.style.boxShadow = 'none';
}

function getFieldLabel(fieldId) {
    const labels = {
        firstName: 'First Name',
        lastName: 'Last Name',
        email: 'Email Address',
        phone: 'Phone Number',
        subject: 'Subject',
        message: 'Message'
    };
    return labels[fieldId] || fieldId;
}

function submitContactForm() {
    const formData = new FormData(document.getElementById('contactForm'));
    const contactData = Object.fromEntries(formData.entries());
    
    // Show loading state
    const submitBtn = document.querySelector('#contactForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Show success message
        showNotification('Message sent successfully! We will get back to you within 2 hours.', 'success');
        
        // Reset form
        document.getElementById('contactForm').reset();
        
        console.log('Contact Data:', contactData);
    }, 2000);
}

// FAQ Functionality
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => toggleFAQ(question));
    });
}

function toggleFAQ(questionElement) {
    const faqItem = questionElement.closest('.faq-item');
    const isActive = faqItem.classList.contains('active');
    
    // Close all FAQ items
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Open clicked item if it wasn't active
    if (!isActive) {
        faqItem.classList.add('active');
    }
}

// Live Chat Functionality
function setupLiveChat() {
    window.openLiveChat = function() {
        showNotification('Live chat feature will be available soon! For immediate assistance, please call us at +94 77 123 4567.', 'info');
    };
}

// Map Functionality
function openMap() {
    const mapUrl = 'https://www.google.com/maps/search/Tissamaharama+Hambantota+Sri+Lanka';
    window.open(mapUrl, '_blank');
}

// Notification System (reuse from booking.js)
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