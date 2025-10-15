// Variável principal: Armazenará todas as tarefas em um array de objetos.
// Cada tarefa tem um ID único, o texto e um status de conclusão.
let tarefas = [];

// --- SELEÇÃO DE ELEMENTOS DO HTML ---
// Selecionamos os elementos HTML com os quais o JS vai interagir.
const inputTarefa = document.getElementById('nova-tarefa-input');
const listaDeTarefas = document.getElementById('lista-de-tarefas');
const btnAdicionar = document.getElementById('adicionar-btn');
const inputPesquisa = document.getElementById('pesquisa-input');
const selectFiltro = document.getElementById('filtro-select');

// --- DICAS DE PERSISTÊNCIA (LOCALSTORAGE) ---
// Função para carregar tarefas salvas no navegador.
function carregarTarefas() {
    // Tenta obter os dados do LocalStorage (onde o navegador guarda dados).
    const tarefasSalvas = localStorage.getItem('esToDoListTarefas');
    // Se houver dados (tarefasSalvas não é nulo/vazio):
    if (tarefasSalvas) {
        // Converte o texto JSON salvo de volta para um array de JavaScript.
        tarefas = JSON.parse(tarefasSalvas);
    }
}

// Função para salvar o array atualizado no navegador.
function salvarTarefas() {
    // Converte o array de JavaScript para um texto JSON.
    // E guarda esse texto no LocalStorage.
    localStorage.setItem('esToDoListTarefas', JSON.stringify(tarefas));
}


// --- RF02, RF06, RF07: RENDERIZAR E FILTRAR TAREFAS ---
// Esta é a função mais importante. Ela é responsável por desenhar a lista na tela.
function renderizarTarefas() {
    // 1. Limpa a lista atual na tela para desenhar a nova versão.
    listaDeTarefas.innerHTML = ''; 
    
    // 2. Lógica de Filtragem (RF07) e Pesquisa (RF06)

    // Pega o valor selecionado no filtro (ex: "todos", "ativos", "concluidos").
    const filtro = selectFiltro.value;
    // Pega o texto digitado na pesquisa, converte para minúsculas e remove espaços.
    const termoPesquisa = inputPesquisa.value.toLowerCase().trim();

    // Cria um array temporário que será o que será exibido.
    let tarefasParaExibir = [];

    // Estrutura de Repetição Principal: Itera sobre TODAS as tarefas.
    for (let i = 0; i < tarefas.length; i++) {
        const tarefa = tarefas[i]; // Pega a tarefa atual no loop.

        // --- LÓGICA DE FILTRAGEM (RF07) ---
        let passaNoFiltro = true; // Assume que a tarefa deve ser exibida.

        // Se o filtro for 'ativos' E a tarefa estiver concluída:
        if (filtro === 'ativos' && tarefa.concluida === true) {
            passaNoFiltro = false; // Não exibe.
        } 
        // Senão, se o filtro for 'concluidos' E a tarefa NÃO estiver concluída:
        else if (filtro === 'concluidos' && tarefa.concluida === false) {
            passaNoFiltro = false; // Não exibe.
        }

        // --- LÓGICA DE PESQUISA (RF06) ---
        let passaNaPesquisa = true; // Assume que a tarefa deve ser exibida.

        // Se houver um termo de pesquisa E o texto da tarefa NÃO o incluir:
        if (termoPesquisa.length > 0 && !tarefa.texto.toLowerCase().includes(termoPesquisa)) {
            passaNaPesquisa = false; // Não exibe.
        }

        // Se a tarefa passar no filtro E na pesquisa:
        if (passaNoFiltro && passaNaPesquisa) {
            // Adiciona a tarefa ao array que será exibido.
            tarefasParaExibir.push(tarefa);
        }
    }


    // 3. Desenha os elementos na tela (RF02)

    // Itera apenas sobre as tarefas que passaram pelos filtros.
    for (let i = 0; i < tarefasParaExibir.length; i++) {
        const tarefa = tarefasParaExibir[i];

        // Cria um novo item de lista (<li>) no HTML.
        const li = document.createElement('li');
        
        // Adiciona as classes Tailwind para estilização.
        let classesTailwind = 'flex justify-between items-center p-3 border border-gray-400 rounded-lg shadow-sm cursor-pointer transition duration-150 ease-in-out hover:bg-gray-50 ';
        
        // Se a tarefa estiver concluída (RF05):
        if (tarefa.concluida === true) {
            // Adiciona a classe 'concluida' para o risco e cor.
            classesTailwind += 'concluida bg-gray-200';
        } else {
            // Adiciona a cor de fundo normal.
            classesTailwind += 'bg-white';
        }

        li.className = classesTailwind;
        li.dataset.id = tarefa.id; // Guarda o ID da tarefa no elemento HTML.
        
        // Cria o conteúdo HTML interno do item da lista.
        li.innerHTML = `
            <span class="tarefa-texto text-gray-800 flex-grow"># ${tarefa.texto}</span>
            <div class="acoes flex space-x-2">
                <button class="editar-btn text-blue-500 hover:text-blue-700 transition duration-150 ease-in-out p-1">📝</button>
                <button class="excluir-btn text-red-500 hover:text-red-700 transition duration-150 ease-in-out p-1">🗑️</button>
            </div>
        `;

        // Atribui eventos de clique (RF03, RF04, RF05).
        
        // Ao clicar no texto: chama a função para mudar o status de conclusão.
        li.querySelector('.tarefa-texto').onclick = function() {
            toggleConcluida(tarefa.id);
        };
        
        // Ao clicar no botão Editar: chama a função de edição.
        li.querySelector('.editar-btn').onclick = function(e) {
            e.stopPropagation(); // Evita acionar o evento do texto (concluir).
            editarTarefa(tarefa.id);
        };
        
        // Ao clicar no botão Excluir: chama a função de exclusão.
        li.querySelector('.excluir-btn').onclick = function(e) {
            e.stopPropagation(); // Evita acionar o evento do texto (concluir).
            excluirTarefa(tarefa.id);
        };

        // Adiciona o novo item (li) à lista principal (ul) na tela.
        listaDeTarefas.appendChild(li);
    }
    
    // Após desenhar, salva o estado atual das tarefas.
    salvarTarefas();
}


// --- RF01: ADICIONAR TAREFA ---
function adicionarTarefa() {
    // Pega o texto do input e remove espaços extras.
    const texto = inputTarefa.value.trim();
    
    // Condicional: Se o texto estiver vazio, alerta e para a função.
    if (texto === "") {
        alert("Por favor, digite uma tarefa!");
        return; 
    }

    // Cria o novo objeto de tarefa.
    const novaTarefa = {
        id: Date.now(), // ID único baseado no momento atual.
        texto: texto,
        concluida: false // Sempre começa como não concluída.
    };

    // Adiciona a nova tarefa ao array principal.
    tarefas.push(novaTarefa);
    
    // Limpa o campo de input.
    inputTarefa.value = ''; 
    
    // Redesenha a lista para que a nova tarefa apareça.
    renderizarTarefas();
}

// Event Listeners para Adicionar
// 1. Ao clicar no botão "+":
btnAdicionar.addEventListener('click', adicionarTarefa);
// 2. Ao pressionar a tecla Enter no campo de input:
inputTarefa.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        adicionarTarefa();
    }
});


// --- RF05: MARCAR COMO CONCLUÍDA ---
function toggleConcluida(id) {
    // Estrutura de Repetição: Procura a tarefa pelo ID.
    for (let i = 0; i < tarefas.length; i++) {
        // Condicional: Se o ID da tarefa atual for igual ao ID procurado:
        if (tarefas[i].id === id) {
            // Inverte o valor booleano: true vira false, false vira true.
            tarefas[i].concluida = !tarefas[i].concluida;
            break; // Para o loop assim que encontrar a tarefa.
        }
    }
    // Redesenha a lista para aplicar o risco.
    renderizarTarefas();
}

// --- RF04: EXCLUIR TAREFA ---
function excluirTarefa(id) {
    // Pede confirmação antes de excluir.
    if (confirm("Tem certeza que deseja excluir esta tarefa?")) {
        // Cria um novo array (temporário) para as tarefas que NÃO serão excluídas.
        const novasTarefas = [];
        
        // Estrutura de Repetição: Itera por todas as tarefas.
        for (let i = 0; i < tarefas.length; i++) {
            // Condicional: Se o ID da tarefa atual for diferente do ID a ser excluído:
            if (tarefas[i].id !== id) {
                // Mantém essa tarefa no novo array.
                novasTarefas.push(tarefas[i]);
            }
        }
        
        // Substitui o array antigo pelo novo (sem a tarefa excluída).
        tarefas = novasTarefas;
        
        // Redesenha a lista para que a tarefa excluída desapareça.
        renderizarTarefas();
    }
}

// --- RF03: EDITAR TAREFA ---
function editarTarefa(id) {
    let tarefaParaEditar = null;
    
    // Procura a tarefa pelo ID.
    for (let i = 0; i < tarefas.length; i++) {
        if (tarefas[i].id === id) {
            tarefaParaEditar = tarefas[i];
            break;
        }
    }

    // Condicional: Se a tarefa foi encontrada:
    if (tarefaParaEditar) {
        // Abre uma caixa de diálogo para o usuário digitar o novo texto.
        const novoTexto = prompt("Edite a tarefa:", tarefaParaEditar.texto);
        
        // Se o usuário digitou algo (não clicou em Cancelar) E não está vazio:
        if (novoTexto !== null && novoTexto.trim() !== "") {
            // Atualiza o texto da tarefa.
            tarefaParaEditar.texto = novoTexto.trim();
            // Redesenha a lista para mostrar a alteração.
            renderizarTarefas();
        }
    }
}

// --- RF06 & RF07: Eventos de Pesquisa e Filtro ---
// Sempre que o texto no input de pesquisa muda: redesenha a lista.
inputPesquisa.addEventListener('input', renderizarTarefas);
// Sempre que a opção no select de filtro muda: redesenha a lista.
selectFiltro.addEventListener('change', renderizarTarefas);


// --- INICIALIZAÇÃO ---
// 1. Carrega as tarefas salvas no navegador (se houver).
carregarTarefas();
// 2. Desenha a lista de tarefas pela primeira vez.
renderizarTarefas();