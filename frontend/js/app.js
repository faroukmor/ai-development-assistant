const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const browseButton = document.getElementById('browse-button');
const chatArea = document.getElementById('chat-area');
const conversationsList = document.getElementById('conversations-list');
const projectStatusBar = document.getElementById('project-status-bar');
const statusDot = document.getElementById('status-dot');
const statusTextValue = document.getElementById('status-text-value');

let currentProjectPath = '';
let conversations = [];
let currentConversationId = null;
let currentController = null;
let isStreaming = false;
let serverOnline = false;

async function checkServerStatus() {
    try {
        const response = await fetch('http://localhost:8000/api/health', {
            method: 'GET',
            signal: AbortSignal.timeout(3000)
        });
        if (response.ok) {
            setServerStatus(true);
        } else {
            setServerStatus(false);
        }
    } catch (error) {
        setServerStatus(false);
    }
}

function setServerStatus(online) {
    serverOnline = online;
    if (online) {
        statusDot.className = 'status-dot online';
        statusTextValue.textContent = 'Online';
        statusTextValue.className = 'status-text-online';
    } else {
        statusDot.className = 'status-dot offline';
        statusTextValue.textContent = 'Offline';
        statusTextValue.className = 'status-text-offline';
    }
}

setInterval(checkServerStatus, 5000);
checkServerStatus();

function createConversation(title) {
    return {
        id: Date.now().toString(),
        title: title,
        createdAt: new Date().toISOString(),
        projectPath: '',
        messages: []
    };
}

function renderConversations() {
    conversationsList.innerHTML = '';

    if (conversations.length === 0) {
        conversationsList.innerHTML = '<div class="empty-conversations">No conversations yet</div>';
        return;
    }

    const sorted = [...conversations].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    sorted.forEach(conv => {
        const item = document.createElement('div');
        item.className = 'conversation-item' + (conv.id === currentConversationId ? ' active' : '');
        item.innerHTML = `
            <div style="flex: 1;">
                <div style="font-weight: 600; color: #ecf0f1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${conv.title}</div>
                <div class="preview">${conv.messages.length} message${conv.messages.length !== 1 ? 's' : ''}</div>
            </div>
        `;
        item.addEventListener('click', () => loadConversation(conv.id));
        conversationsList.appendChild(item);
    });
}

function startNewConversation() {
    abortCurrentStream();
    clearChatArea();

    currentConversationId = null;
    currentProjectPath = '';
    projectStatusBar.textContent = '';
    projectStatusBar.className = '';
    projectStatusBar.style.display = 'none';
    addWelcomeMessage();
    renderConversations();
}

function addWelcomeMessage() {
    const div = document.createElement('div');
    div.className = 'ai-message';
    div.textContent = 'Hello! Please select a project folder first to start working with me.';
    div.dataset.sender = 'ai';
    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;
}

function loadConversation(id) {
    abortCurrentStream();
    clearChatArea();

    const conv = conversations.find(c => c.id === id);
    if (!conv) {
        console.error('Conversation not found:', id);
        return;
    }

    currentConversationId = id;
    currentProjectPath = conv.projectPath || '';

    chatArea.innerHTML = '';
    conv.messages.forEach(msg => {
        const div = document.createElement('div');
        div.className = msg.sender === 'user' ? 'user-message' : 'ai-message';
        div.textContent = msg.text;
        div.dataset.sender = msg.sender;

        if (msg.sender === 'user') {
            div.style.textAlign = 'right';
            div.style.margin = '10px 0';
            div.style.color = '#000';
            div.style.fontWeight = 'bold';
        } else {
            div.style.textAlign = 'left';
            div.style.margin = '10px 0';
            div.style.color = '#f8fafc';
        }

        chatArea.appendChild(div);
    });
    chatArea.scrollTop = chatArea.scrollHeight;

    showProjectStatus(currentProjectPath || 'No project loaded', currentProjectPath ? 'success' : '');

    renderConversations();
}

function abortCurrentStream() {
    if (currentController) {
        currentController.abort();
        currentController = null;
    }
    isStreaming = false;
}

function clearChatArea() {
    chatArea.innerHTML = '';
}

function saveMessageToConversation(text, sender) {
    if (!currentConversationId) {
        const title = text.substring(0, 30) + (text.length > 30 ? '...' : '');
        const newConv = createConversation(title);
        newConv.projectPath = currentProjectPath;
        newConv.messages = [
            { text: 'Hello! I am your AI development assistant. Select a project folder, then ask your question.', sender: 'ai' }
        ];
        conversations.push(newConv);
        currentConversationId = newConv.id;
        renderConversations();
    }

    const conv = conversations.find(c => c.id === currentConversationId);
    if (conv) {
        conv.messages.push({ text: text, sender: sender });
    }
}



function addMessage(text, sender, save = true) {
    const div = document.createElement('div');
    div.className = sender === 'user' ? 'user-message' : 'ai-message';
    div.textContent = text;
    div.dataset.sender = sender;

    if (sender === 'user') {
        div.style.textAlign = 'right';
        div.style.margin = '10px 0';
        div.style.color = '#000';
        div.style.fontWeight = 'bold';
    } else {
        div.style.textAlign = 'left';
        div.style.margin = '10px 0';
        div.style.color = '#f8fafc';
    }

    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;

    if (save) {
        saveMessageToConversation(text, sender);
    }

    return div;
}

function showProjectStatus(message, type = '') {
    projectStatusBar.textContent = message;
    projectStatusBar.className = type;
    projectStatusBar.style.display = 'block';
}

async function browseAndLoadFolder() {
    projectStatusBar.textContent = 'Opening file manager...';
    projectStatusBar.className = '';
    projectStatusBar.style.display = 'block';

    try {
        const response = await fetch('http://localhost:8000/api/browse-folder');
        const data = await response.json();

        if (data.error) {
            showProjectStatus('Error: ' + data.error, 'error');
            return;
        }

        if (!data.project_path) {
            showProjectStatus('No folder selected', 'error');
            return;
        }

        currentProjectPath = data.project_path;
        showProjectStatus('Folder added: ' + currentProjectPath, 'success');

        if (currentConversationId) {
            const conv = conversations.find(c => c.id === currentConversationId);
            if (conv) conv.projectPath = currentProjectPath;
            renderConversations();
        }

    } catch (error) {
        console.error('❌ Browse error:', error);
        showProjectStatus('Failed to connect to server', 'error');
    }
}

browseButton.addEventListener('click', browseAndLoadFolder);

async function handleSend() {
    if (!serverOnline) {
        showProjectStatus('Server is offline. Please start the backend.', 'error');
        return;
    }

    if (!currentProjectPath) {
        showProjectStatus('Please select a project folder first', 'error');
        addMessage('Please select a project folder before sending a message.', 'ai', false);
        return;
    }

    if (isStreaming) return;

    abortCurrentStream();

    const text = messageInput.value.trim();
    if (text === '') return;

    console.log('🚀 Sending:', text);

    addMessage(text, 'user');
    messageInput.value = '';
    messageInput.disabled = true;
    sendButton.disabled = true;

    const aiDiv = document.createElement('div');
    aiDiv.className = 'ai-message';
    aiDiv.textContent = 'Writing...';
    aiDiv.style.textAlign = 'left';
    aiDiv.style.margin = '10px 0';
    aiDiv.style.color = '#f8fafc';
    chatArea.appendChild(aiDiv);
    chatArea.scrollTop = chatArea.scrollHeight;

    currentController = new AbortController();
    isStreaming = true;

    try {
        console.log('📡 POST to http://localhost:8000/api/chat');

        const timeoutId = setTimeout(() => currentController.abort(), 30000);

        const response = await fetch('http://localhost:8000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                question: text,
                project_path: currentProjectPath || undefined
            }),
            signal: currentController.signal
        });

        clearTimeout(timeoutId);

        console.log('📥 Status:', response.status);

        if (!response.ok) {
            aiDiv.textContent = 'Server error (' + response.status + ')';
            aiDiv.style.color = 'red';
            currentController = null;
            isStreaming = false;
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullResponse = '';
        let chunkCount = 0;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            if (!chunk) continue;

            fullResponse += chunk;
            chunkCount++;
            console.log('📦 Chunk #' + chunkCount + ':', JSON.stringify(chunk));

            if (chunkCount === 1) {
                aiDiv.textContent = '';
                aiDiv.style.color = '#f8fafc';
                aiDiv.style.fontStyle = 'normal';
            }

            aiDiv.textContent = fullResponse;
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        console.log('✅ Done. Total chunks:', chunkCount);

        if (chunkCount === 0) {
            aiDiv.textContent = 'No response received from model.';
            aiDiv.style.color = 'red';
        } else {
            saveMessageToConversation(fullResponse, 'ai');
        }

        currentController = null;
        isStreaming = false;

    } catch (error) {
        console.error('❌ Error:', error);
        if (error.name === 'AbortError') {
            aiDiv.textContent = 'Response cancelled.';
        } else {
            aiDiv.textContent = 'Failed to connect to server.';
        }
        aiDiv.style.color = 'red';
        currentController = null;
        isStreaming = false;
    } finally {
        messageInput.disabled = false;
        sendButton.disabled = false;
        messageInput.focus();
    }
}

sendButton.addEventListener('click', handleSend);
document.getElementById('new-conv-button').addEventListener('click', startNewConversation);

messageInput.addEventListener('keypress', function (event) {
    if (event.key === 'Enter') {
        handleSend();
    }
});

addWelcomeMessage();
renderConversations();
