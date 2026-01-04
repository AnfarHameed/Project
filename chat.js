const chat = {
    init: function () {
        const container = document.getElementById('chat-container');
        if (!container) return;

        container.innerHTML = `
        <div class="chat-widget">
            <div class="chat-window" id="chatWindow">
                <div class="chat-header">
                    <h3>Luxe Concierge</h3>
                    <i class="fas fa-times" style="cursor: pointer; color: var(--text-muted);" onclick="chat.toggle()"></i>
                </div>
                <div class="chat-messages" id="chatMessages">
                    <div class="message received">Welcome to Pat. How can we assist you today?</div>
                </div>
                <div class="chat-input-area">
                    <input type="text" id="chatInput" placeholder="Type a message..." onkeypress="chat.handleEnter(event)">
                    <button onclick="chat.sendMessage()"><i class="fas fa-paper-plane"></i></button>
                </div>
            </div>
            <div class="chat-toggle" onclick="chat.toggle()">
                <i class="fas fa-comment-alt"></i>
            </div>
        </div>
        `;
    },

    toggle: function () {
        const window = document.getElementById('chatWindow');
        window.classList.toggle('active');
    },

    handleEnter: function (e) {
        if (e.key === 'Enter') {
            this.sendMessage();
        }
    },

    sendMessage: function () {
        const input = document.getElementById('chatInput');
        const text = input.value.trim();

        if (text) {
            this.addMessage(text, 'sent');
            input.value = '';

            // Auto reply mockup
            setTimeout(() => {
                this.addMessage("Thank you for your message. An agent will be with you shortly.", 'received');
            }, 1000);
        }
    },

    addMessage: function (text, type) {
        const messages = document.getElementById('chatMessages');
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${type}`;
        msgDiv.innerText = text;
        messages.appendChild(msgDiv);
        messages.scrollTop = messages.scrollHeight;
    }
};

// Initialize after DOM load is handled in app.js or self-invoked
document.addEventListener('DOMContentLoaded', () => {
    chat.init();
});
