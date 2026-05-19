const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const pty = require('node-pty');
const os = require('os');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';

// Map of active terminals
const terminals = {};

wss.on('connection', (ws) => {
    // Generate a unique ID for this connection
    const termId = Math.random().toString(36).substring(7);

    // Spawn a new pseudo-terminal
    const ptyProcess = pty.spawn(shell, [], {
        name: 'xterm-color',
        cols: 80,
        rows: 30,
        cwd: process.env.HOME,
        env: process.env
    });

    terminals[termId] = ptyProcess;

    // Send terminal output to the client
    ptyProcess.onData(data => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'output', data: data }));
        }
    });

    // Receive data from the client and write to the terminal
    ws.on('message', message => {
        try {
            const parsed = JSON.parse(message);
            if (parsed.type === 'input') {
                ptyProcess.write(parsed.data);
            } else if (parsed.type === 'resize') {
                ptyProcess.resize(parsed.cols, parsed.rows);
            }
        } catch (e) {
            console.error('Invalid message format', e);
        }
    });

    ws.on('close', () => {
        ptyProcess.kill();
        delete terminals[termId];
    });
});

const PORT = process.env.PORT || 3000;
const HOST = '127.0.0.1'; // Bind strictly to localhost for security
server.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
});
