const messaging = {
    // Key for localStorage
    STORAGE_KEY: 'pat_messages',

    // Initialize storage if empty
    init: function () {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
        }
    },

    // Send a message
    sendMessage: function (senderEmail, receiverEmail, text) {
        this.init();
        const messages = JSON.parse(localStorage.getItem(this.STORAGE_KEY));

        const newMessage = {
            id: Date.now(),
            sender: senderEmail,
            receiver: receiverEmail,
            text: text,
            timestamp: new Date().toISOString(),
            read: false
        };

        messages.push(newMessage);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(messages));
        return newMessage;
    },

    // Get conversation history between two users
    getMessages: function (user1, user2) {
        this.init();
        const messages = JSON.parse(localStorage.getItem(this.STORAGE_KEY));
        return messages.filter(m =>
            (m.sender === user1 && m.receiver === user2) ||
            (m.sender === user2 && m.receiver === user1)
        ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    },

    // Get list of active conversations for a user
    getConversations: function (currentUserEmail) {
        this.init();
        const messages = JSON.parse(localStorage.getItem(this.STORAGE_KEY));
        const conversations = {};

        messages.forEach(m => {
            if (m.sender === currentUserEmail || m.receiver === currentUserEmail) {
                const otherUser = m.sender === currentUserEmail ? m.receiver : m.sender;

                // Keep track of the latest message for this contact
                if (!conversations[otherUser] || new Date(m.timestamp) > new Date(conversations[otherUser].timestamp)) {
                    conversations[otherUser] = m;
                }
            }
        });

        // Convert to array and sort by latest message
        return Object.entries(conversations).map(([email, lastMsg]) => ({
            email: email,
            lastMessage: lastMsg
        })).sort((a, b) => new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp));
    }
};
