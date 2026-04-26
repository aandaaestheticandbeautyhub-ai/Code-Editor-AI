export const STARTER_FILES = [
  {
    path: "index.html",
    language: "html",
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hello CodePilot</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div id="app">
    <h1>Welcome to CodePilot AI</h1>
    <p>Your personal AI coding partner.</p>
    <button id="action-btn">Click me</button>
  </div>
  <script src="script.js"></script>
</body>
</html>`
  },
  {
    path: "style.css",
    language: "css",
    content: `body {
  font-family: system-ui, sans-serif;
  background: #1e1e2e;
  color: #cdd6f4;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  margin: 0;
}

#app {
  text-align: center;
  background: #313244;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.3);
}

button {
  background: #89b4fa;
  color: #11111b;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  margin-top: 1rem;
}

button:hover {
  background: #b4befe;
}`
  },
  {
    path: "script.js",
    language: "javascript",
    content: `document.getElementById('action-btn').addEventListener('click', () => {
  console.log('Button clicked!');
  alert('Hello from CodePilot AI!');
});`
  },
  {
    path: "README.md",
    language: "markdown",
    content: `# Welcome to CodePilot AI

This is a modern, futuristic web-based code editor with a built-in AI assistant.
Feel free to ask the assistant to generate code, explain snippets, or fix bugs!
`
  }
];

export const getLanguageFromExtension = (filename: string) => {
  if (filename.endsWith('.html')) return 'html';
  if (filename.endsWith('.css')) return 'css';
  if (filename.endsWith('.js')) return 'javascript';
  if (filename.endsWith('.ts')) return 'typescript';
  if (filename.endsWith('.py')) return 'python';
  if (filename.endsWith('.json')) return 'json';
  if (filename.endsWith('.md')) return 'markdown';
  return 'plaintext';
};
