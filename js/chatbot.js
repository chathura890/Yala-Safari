class YalaSafariChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.botResponses = {
            greetings: [
                "Hello! I'm your Yala Safari Assistant. How can I help you plan your perfect safari adventure?",
                "Welcome to Yala Safari Cab! I'm here to assist you with bookings and safari information.",
                "Hi there! Ready to explore the wild beauty of Yala? How can I help you today?"
            ],
            packages: [
                "We offer several exciting safari packages:\n\n🦁 Half Day Safari (3-4 hours) - $45\n🐘 Full Day Safari (8 hours) - $85\n🌅 Sunrise Safari (4 hours) - $55\n🌙 Night Safari (3 hours) - $65\n\nWhich package interests you the most?"
            ],
            timing: [
                "The best time to visit Yala National Park:\n\n🌞 Dry Season (May-September): Best wildlife viewing, animals gather at water sources\n🌧️ Wet Season (October-April): Lush landscapes, fewer crowds, some areas may be closed\n\nPeak season is July-August. Would you like help choosing dates?"
            ],
            booking: [
                "I'd love to help you book your safari! Here's what I need:\n\n📅 Preferred date\n👥 Number of people\n🕐 Preferred time\n🦌 Safari package\n\nYou can also click the 'Book Now' button on our website to start your booking immediately!"
            ],
            animals: [
                "Yala is famous for its incredible wildlife:\n\n🐆 Sri Lankan Leopards (highest density in the world!)\n🐘 Asian Elephants\n🐻 Sloth Bears\n🦬 Water Buffalo\n🦌 Spotted Deer\n🐊 Crocodiles\n🦚 Peacocks\n🦅 Over 200 bird species\n\nWhich animals are you most excited to see?"
            ],
            location: [
                "Yala National Park is located in southeastern Sri Lanka:\n\n📍 6 hours drive from Colombo\n📍 4 hours from Kandy\n📍 2 hours from Galle\n📍 30 minutes from Tissamaharama\n\nWe provide pickup services from major cities. Need transportation arrangements?"
            ],
            price: [
                "Our safari prices include:\n\n💰 Vehicle with experienced driver\n💰 Park entrance fees\n💰 Refreshments\n💰 Binoculars\n💰 Photography assistance\n\nPrices start from $45 for half-day safaris. Group discounts available! How many people in your group?"
            ],
            accommodation: [
                "We can recommend great accommodations near Yala:\n\n🏨 Luxury: Cinnamon Wild, Jetwing Yala\n🏡 Mid-range: Elephant Reach, Green Paradise\n🏕️ Budget: Yala Safari Camping, Wild Beach Tented Safari\n\nWould you like me to help arrange accommodation?"
            ]
        };
        
        this.init();
    }

    init() {
        this.createEventListeners();
        this.showInitialMessage();
    }

    createEventListeners() {
        // Toggle button
        const toggleBtn = document.querySelector('.chatbot-toggle');
        toggleBtn.addEventListener('click', () => this.toggleChat());

        // Close button
        const closeBtn = document.querySelector('.chatbot-close');
        closeBtn.addEventListener('click', () => this.closeChat());

        // Send button and input
        const sendBtn = document.querySelector('.chatbot-send');
        const input = document.querySelector('.chatbot-input input');
        
        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Suggestion buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-btn')) {
                this.handleSuggestion(e.target.textContent);
            }
        });
    }

    toggleChat() {
        const container = document.querySelector('.chatbot-container');
        const notification = document.querySelector('.chat-notification');
        
        if (this.isOpen) {
            this.closeChat();
        } else {
            container.classList.add('active');
            this.isOpen = true;
            if (notification) notification.style.display = 'none';
        }
    }

    closeChat() {
        const container = document.querySelector('.chatbot-container');
        container.classList.remove('active');
        this.isOpen = false;
    }

    showInitialMessage() {
        setTimeout(() => {
            const greetings = this.botResponses.greetings;
            const message = greetings[Math.floor(Math.random() * greetings.length)];
            this.addBotMessage(message);
        }, 1000);
    }

    sendMessage() {
        const input = document.querySelector('.chatbot-input input');
        const message = input.value.trim();
        
        if (!message) return;

        this.addUserMessage(message);
        input.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Generate bot response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addBotMessage(response);
        }, 1500);
    }

    addUserMessage(message) {
        const messagesContainer = document.querySelector('.chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${message}</p>
                <span class="message-time">${this.getCurrentTime()}</span>
            </div>
            <div class="message-avatar">
                <i class="fas fa-user"></i>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addBotMessage(message) {
        const messagesContainer = document.querySelector('.chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-paw"></i>
            </div>
            <div class="message-content">
                <p>${message.replace(/\n/g, '<br>')}</p>
                <span class="message-time">${this.getCurrentTime()}</span>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const messagesContainer = document.querySelector('.chatbot-messages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-indicator';
        typingDiv.id = 'typing-indicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-paw"></i>
            </div>
            <div class="message-content">
                <p>Assistant is typing...</p>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    generateResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        // Greeting responses
        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            return this.botResponses.greetings[Math.floor(Math.random() * this.botResponses.greetings.length)];
        }
        
        // Package inquiries
        if (message.includes('package') || message.includes('safari') || message.includes('tour')) {
            return this.botResponses.packages[0];
        }
        
        // Timing inquiries
        if (message.includes('when') || message.includes('time') || message.includes('best') || message.includes('season')) {
            return this.botResponses.timing[0];
        }
        
        // Booking inquiries
        if (message.includes('book') || message.includes('reserve') || message.includes('appointment')) {
            return this.botResponses.booking[0];
        }
        
        // Animal inquiries
        if (message.includes('animal') || message.includes('leopard') || message.includes('elephant') || message.includes('wildlife')) {
            return this.botResponses.animals[0];
        }
        
        // Location inquiries
        if (message.includes('where') || message.includes('location') || message.includes('how to get') || message.includes('distance')) {
            return this.botResponses.location[0];
        }
        
        // Price inquiries
        if (message.includes('price') || message.includes('cost') || message.includes('fee') || message.includes('charge')) {
            return this.botResponses.price[0];
        }
        
        // Accommodation inquiries
        if (message.includes('hotel') || message.includes('stay') || message.includes('accommodation') || message.includes('lodge')) {
            return this.botResponses.accommodation[0];
        }
        
        // Thank you responses
        if (message.includes('thank') || message.includes('thanks')) {
            return "You're very welcome! Is there anything else you'd like to know about Yala Safari? I'm here to help make your wildlife adventure unforgettable! 🦁";
        }
        
        // Default response
        return "I'd be happy to help you with that! I can assist you with:\n\n🦁 Safari packages and pricing\n📅 Best visiting times\n🐘 Wildlife information\n📍 Location and directions\n🏨 Accommodation recommendations\n📞 Booking assistance\n\nWhat would you like to know more about?";
    }

    handleSuggestion(suggestionText) {
        const input = document.querySelector('.chatbot-input input');
        
        switch(suggestionText) {
            case 'Safari Packages':
                input.value = 'Tell me about your safari packages';
                break;
            case 'Best Time to Visit':
                input.value = 'When is the best time to visit Yala?';
                break;
            case 'Make Booking':
                input.value = 'I want to make a booking';
                break;
            case 'Wildlife Info':
                input.value = 'What animals can I see in Yala?';
                break;
        }
        
        this.sendMessage();
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }

    scrollToBottom() {
        const messagesContainer = document.querySelector('.chatbot-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new YalaSafariChatbot();
    
    // Show notification badge after 5 seconds
    setTimeout(() => {
        const notification = document.querySelector('.chat-notification');
        if (notification) {
            notification.style.display = 'flex';
        }
    }, 5000);
});