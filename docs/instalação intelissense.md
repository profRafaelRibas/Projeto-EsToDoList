Configurando Autocomplete no VSCode
Passo 1: Instalar a Extensão

Abra o VSCode
Vá em Extensions (ícone de quadradinhos na barra lateral, ou Ctrl+Shift+X)
Procure por: Tailwind CSS IntelliSense
Instale a extensão oficial da Tailwind Labs

Passo 2: Criar arquivo de configuração
Mesmo usando CDN, você precisa criar um arquivo tailwind.config.js na raiz do projeto para o autocomplete funcionar:
javascript/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./**/*.{html,js}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
Por quê?
A extensão do VSCode usa esse arquivo para saber que você está usando Tailwind e ativa o autocomplete.
Passo 3: (Opcional) Configurar o VSCode
Crie ou edite o arquivo .vscode/settings.json na raiz do projeto:
json{
  "tailwindCSS.includeLanguages": {
    "html": "html",
    "javascript": "javascript"
  },
  "editor.quickSuggestions": {
    "strings": true
  }
}
O que isso faz?
Garante que o autocomplete funcione em HTML e JavaScript, inclusive dentro de strings.

Testando o Autocomplete
Abra seu HTML e comece a digitar uma classe:
html<div class="bg-">
Ao digitar bg-, deve aparecer uma lista de sugestões como:

bg-blue-500
bg-red-500
bg-gray-100
etc.

Você também verá:

✅ Cores ao lado das classes de cor
✅ Documentação ao passar o mouse sobre a classe
✅ Valores CSS correspondentes