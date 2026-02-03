// Feedback Page JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    initializeFeedbackForm();
    initializeStarRatings();
    initializeReviewFilters();
    animateRatingBars();
});

// Feedback Form Initialization
function initializeFeedbackForm() {
    const form = document.getElementById('feedbackForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateFeedbackForm()) {
            submitFeedbackForm();
        }
    });

    // Real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

// Star Rating System
function initializeStarRatings() {
    // Main star rating
    const starRating = document.querySelector('.star-rating');
    const stars = starRating.querySelectorAll('.star');
    
    stars.forEach((star, index) => {
        star.addEventListener('mouseover', () => highlightStars(stars, index));
        star.addEventListener('mouseout', () => resetStars(stars));
        star.addEventListener('click', () => selectRating(stars, index));
    });

    // Category ratings
    const categoryRatings = document.querySelectorAll('.mini-star-rating');
    categoryRatings.forEach(rating => {
        const stars = rating.querySelectorAll('.mini-star');
        const category = rating.dataset.category;
        
        stars.forEach((star, index) => {
            star.addEventListener('mouseover', () => highlightMiniStars(stars, index));
            star.addEventListener('mouseout', () => resetMiniStars(stars, category));
            star.addEventListener('click', () => selectCategoryRating(stars, index, category));
        });
    });
}

function highlightStars(stars, index) {
    stars.forEach((star, i) => {
        if (i <= index) {
            star.style.color = '#FFD54F';
        } else {
            star.style.color = '#ddd';
        }
    });
}

function resetStars(stars) {
    const checkedInput = document.querySelector('.star-rating input:checked');
    if (checkedInput) {
        const checkedIndex = parseInt(checkedInput.value) - 1;
        highlightStars(stars, 4 - checkedIndex); // Reverse order in HTML
    } else {
        stars.forEach(star => star.style.color = '#ddd');
    }
}

function selectRating(stars, index) {
    const ratingValue = 5 - index; // Reverse order
    const radioInput = document.getElementById(`star${ratingValue}`);
    radioInput.checked = true;
    highlightStars(stars, index);
}

function highlightMiniStars(stars, index) {
    stars.forEach((star, i) => {
        if (i <= index) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function resetMiniStars(stars, category) {
    const selectedRating = window.categoryRatings?.[category] || 0;
    stars.forEach((star, i) => {
        if (i < selectedRating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function selectCategoryRating(stars, index, category) {
    const ratingValue = index + 1;
    
    // Store rating
    if (!window.categoryRatings) window.categoryRatings = {};
    window.categoryRatings[category] = ratingValue;
    
    // Update visual state
    stars.forEach((star, i) => {
        if (i <= index) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Form Validation
function validateFeedbackForm() {
    const requiredFields = ['customerName', 'customerEmail', 'tripDate', 'serviceType', 'reviewTitle', 'reviewText'];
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

    // Validate overall rating
    const ratingSelected = document.querySelector('.star-rating input:checked');
    if (!ratingSelected) {
        isValid = false;
        errors.push('Overall rating is required');
    }

    // Validate email format
    const email = document.getElementById('customerEmail');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value && !emailRegex.test(email.value)) {
        isValid = false;
        errors.push('Please enter a valid email address');
        markFieldError(email);
    }

    // Validate trip date (not in future)
    const tripDate = document.getElementById('tripDate');
    if (tripDate.value) {
        const selectedDate = new Date(tripDate.value);
        const today = new Date();
        if (selectedDate > today) {
            isValid = false;
            errors.push('Trip date cannot be in the future');
            markFieldError(tripDate);
        }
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
    
    if (fieldId === 'customerEmail' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
            markFieldError(field);
            return false;
        }
    }
    
    if (fieldId === 'tripDate' && field.value) {
        const selectedDate = new Date(field.value);
        const today = new Date();
        if (selectedDate > today) {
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
        customerName: 'Name',
        customerEmail: 'Email Address',
        tripDate: 'Trip Date',
        serviceType: 'Service Type',
        reviewTitle: 'Review Title',
        reviewText: 'Review'
    };
    return labels[fieldId] || fieldId;
}

function submitFeedbackForm() {
    const formData = new FormData(document.getElementById('feedbackForm'));
    const feedbackData = Object.fromEntries(formData.entries());
    
    // Add rating data
    const overallRating = document.querySelector('.star-rating input:checked')?.value;
    feedbackData.overallRating = overallRating;
    feedbackData.categoryRatings = window.categoryRatings || {};
    
    // Show loading state
    const submitBtn = document.querySelector('#feedbackForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Show success message
        showNotification('Thank you for your feedback! Your review has been submitted successfully.', 'success');
        
        // Reset form
        resetFeedbackForm();
        
        console.log('Feedback Data:', feedbackData);
    }, 2000);
}

function resetFeedbackForm() {
    document.getElementById('feedbackForm').reset();
    
    // Reset star ratings
    document.querySelectorAll('.star').forEach(star => star.style.color = '#ddd');
    document.querySelectorAll('.mini-star').forEach(star => star.classList.remove('active'));
    
    // Reset category ratings
    window.categoryRatings = {};
    
    // Reset field errors
    const inputs = document.querySelectorAll('#feedbackForm input, #feedbackForm select, #feedbackForm textarea');
    inputs.forEach(input => clearFieldError(input));
}

// Review Filters
function initializeReviewFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Apply filter
            const filterType = btn.textContent.toLowerCase();
            filterReviews(filterType);
        });
    });
    
    // Load more reviews
    const loadMoreBtn = document.querySelector('.load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreReviews);
    }
}

function filterReviews(filterType) {
    const reviewItems = document.querySelectorAll('.review-item');
    
    reviewItems.forEach(item => {
        const rating = item.dataset.rating;
        let shouldShow = true;
        
        if (filterType.includes('5 stars')) {
            shouldShow = rating === '5';
        } else if (filterType.includes('4 stars')) {
            shouldShow = rating === '4';
        } else if (filterType.includes('recent')) {
            // Show most recent (this is a simplified version)
            shouldShow = true;
        }
        // 'all reviews' shows everything
        
        if (shouldShow) {
            item.style.display = 'block';
            item.style.animation = 'fadeIn 0.5s ease';
        } else {
            item.style.display = 'none';
        }
    });
}

function loadMoreReviews() {
    const loadMoreBtn = document.querySelector('.load-more-btn');
    loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    
    // Simulate loading more reviews
    setTimeout(() => {
        showNotification('All reviews are currently displayed. Check back later for more customer feedback!', 'info');
        loadMoreBtn.innerHTML = '<i class="fas fa-plus"></i> Load More Reviews';
    }, 1500);
}

// Animate Rating Bars
function animateRatingBars() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bars = entry.target.querySelectorAll('.bar-fill');
                bars.forEach(bar => {
                    const width = bar.style.width;
                    bar.style.width = '0%';
                    setTimeout(() => {
                        bar.style.width = width;
                    }, 100);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    const ratingOverview = document.querySelector('.rating-overview');
    if (ratingOverview) {
        observer.observe(ratingOverview);
    }
}

// Notification System (reuse from other pages)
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