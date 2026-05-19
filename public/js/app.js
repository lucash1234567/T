document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Monaco Editor
    const editor = monaco.editor.create(document.getElementById('editor-container'), {
        value: '// Welcome to the Autonomous AI IDE\n// The AI backend can read and write files here.',
        language: 'javascript',
        theme: 'vs-dark',
        automaticLayout: true
    });

    // 2. Initialize xterm.js Terminal
    const term = new Terminal({
        theme: {
            background: '#000000',
            foreground: '#ffffff'
        },
        fontFamily: 'Menlo, Monaco, "Courier New", monospace',
        fontSize: 14
    });

    const fitAddon = new FitAddon.FitAddon();
    term.loadAddon(fitAddon);
    term.open(document.getElementById('terminal-container'));
    fitAddon.fit();

    // Resize terminal when window resizes
    window.addEventListener('resize', () => {
        fitAddon.fit();
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'resize',
                cols: term.cols,
                rows: term.rows
            }));
        }
    });

    // 3. Connect WebSocket to Backend
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onopen = () => {
        term.write('\r\n*** Connected to Backend Terminal ***\r\n');

        // Initial resize
        ws.send(JSON.stringify({
            type: 'resize',
            cols: term.cols,
            rows: term.rows
        }));
    };

    ws.onmessage = (event) => {
        try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'output') {
                term.write(msg.data);
            }
        } catch (e) {
            console.error('Error parsing message from backend:', e);
        }
    };

    ws.onclose = () => {
        term.write('\r\n*** Disconnected from Backend Terminal ***\r\n');
    };

    // Send terminal keystrokes to backend
    term.onData(data => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'input',
                data: data
            }));
        }
    });

    // 4. AI Planner Interaction
    const aiPromptInput = document.getElementById('ai-prompt');
    const sendAiBtn = document.getElementById('send-ai-btn');
    const planStepsUl = document.getElementById('plan-steps');
    const aiStatus = document.getElementById('ai-status');
    const currentGoal = document.getElementById('current-goal');

    sendAiBtn.addEventListener('click', () => {
        const prompt = aiPromptInput.value.trim();
        if (!prompt) return;

        currentGoal.textContent = prompt;
        aiPromptInput.value = '';
        aiStatus.textContent = 'AI Status: Delegating to CLI...';
        aiStatus.style.color = '#2196F3'; // Blue

        planStepsUl.innerHTML = '';
        addPlanStep('Sending prompt to underlying AI CLI...');

        // Assuming 'gemini' CLI is installed in the environment.
        // We instruct the terminal to execute the gemini CLI with the user prompt.
        // The prompt is wrapped in quotes to handle spaces.
        const command = `gemini "${prompt.replace(/"/g, '\\"')}"\r`;

        ws.send(JSON.stringify({ type: 'input', data: command }));

        setTimeout(() => {
            addPlanStep('Waiting for CLI to process autonomous tasks...');
            aiStatus.textContent = 'AI Status: Monitoring Output';
            aiStatus.style.color = '#ff9800'; // Orange
        }, 500);
    });

    function addPlanStep(text) {
        const li = document.createElement('li');
        li.textContent = text;
        planStepsUl.appendChild(li);
        planStepsUl.scrollTop = planStepsUl.scrollHeight;
    }
});