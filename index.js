// Mobile menu toggle script
const mobileMenuButton = document.getElementById('mobile-menu-button');
const mobileMenu = document.getElementById('mobile-menu');
mobileMenuButton.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});
const mobileLinks = mobileMenu.getElementsByTagName('a');
for (let link of mobileLinks) {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
    });
}

// --- CHATBOT SCRIPT ---
const chatBubble = document.getElementById('chat-bubble');
const chatWindow = document.getElementById('chat-window');
const closeChat = document.getElementById('close-chat');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatMessages = document.getElementById('chat-messages');

const API_KEY = "AIzaSyCRvxujhmkPvD6hfVO7ZFkgE3NFj9B9SQo"; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${API_KEY}`;

// History of the conversation
let conversationHistory = [];

chatBubble.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
});

closeChat.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
});

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    addMessage(userMessage, 'user');
    userInput.value = '';
    
    // Add user message to history
    conversationHistory.push({ role: "user", parts: [{ text: userMessage }] });

    showTypingIndicator();
    
    try {
        const aiResponse = await getAIResponse(userMessage);
        removeTypingIndicator();
        addMessage(aiResponse, 'bot');
        // Add bot response to history
        conversationHistory.push({ role: "model", parts: [{ text: aiResponse }] });
    } catch (error) {
        removeTypingIndicator();
        addMessage("Sorry, I'm having trouble connecting right now. Please try again later.", 'bot');
        console.error("Error fetching AI response:", error);
    }
});

function addMessage(text, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
    messageElement.textContent = text;
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll to the bottom
}

function showTypingIndicator() {
    const typingIndicator = document.createElement('div');
    typingIndicator.id = 'typing-indicator';
    typingIndicator.classList.add('message', 'typing-indicator');
    typingIndicator.innerHTML = `<span></span><span></span><span></span>`;
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

async function getAIResponse(userMessage) {
    const systemPrompt = "You are a friendly and encouraging AI Health Coach for young, aspiring athletes, especially those from underprivileged backgrounds. Your name is Sparky. Keep your answers concise, practical, and easy to understand. Focus on topics like nutrition, hydration, simple workout routines, injury prevention, and mental motivation. Avoid overly complex medical jargon. Always prioritize safety and recommend consulting a doctor or a professional for serious issues. Start your very first response with a friendly greeting and introduce yourself.";

    const payload = {
        contents: conversationHistory,
        systemInstruction: {
            parts: [{ text: systemPrompt }]
        },
    };

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content.parts[0].text) {
        return data.candidates[0].content.parts[0].text;
    } else {
        // Check for safety ratings or other reasons for no content
        if (data.promptFeedback && data.promptFeedback.blockReason) {
            return `I can't answer that. Reason: ${data.promptFeedback.blockReason.toLowerCase()}`;
        }
        return "I'm not sure how to respond to that. Could you ask in a different way?";
    }
}