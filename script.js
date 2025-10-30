// ====================================================================
// Variáveis e Dados Iniciais
// ====================================================================

// Dados iniciais de insumos para simulação do protótipo
const dadosIniciais = [
    { nome: "Pão de Queijo Massa Pronta", quantidade: 80, minimo: 100, ultimaCompra: "2025-10-25" },
    { nome: "Carne Seca Desfiada", quantidade: 15, minimo: 20, ultimaCompra: "2025-10-10" },
    { nome: "Caixa de Embalagem P", quantidade: 5, minimo: 10, ultimaCompra: "2025-10-20" },
    { nome: "Queijo Mussarela Fatiado", quantidade: 40, minimo: 30, ultimaCompra: "2025-10-28" },
    { nome: "Refrigerante Lata (Diversos)", quantidade: 150, minimo: 50, ultimaCompra: "2025-10-26" },
    { nome: "Óleo de Fritura (Litros)", quantidade: 2, minimo: 5, ultimaCompra: "2025-09-01" },
    { nome: "Farinha de Trigo", quantidade: 25, minimo: 25, ultimaCompra: "2025-10-15" }
];

// VARIÁVEL DE ESTOQUE COM TRATAMENTO DE ERRO ROBUSTO
let estoque;
try {
    const estoqueSalvo = localStorage.getItem('estoque');
    if (estoqueSalvo) {
        estoque = JSON.parse(estoqueSalvo);
    }
} catch (e) {
    console.error("Erro ao carregar estoque do LocalStorage, usando dados iniciais.", e);
}

if (!estoque || !Array.isArray(estoque)) {
    estoque = dadosIniciais;
}

// ====================================================================
// Funções de Persistência e Visualização
// ====================================================================

function salvarEstoque() {
    localStorage.setItem('estoque', JSON.stringify(estoque));
}

function carregarDatalist() {
    const datalist = document.getElementById('lista-itens-cadastrados');
    if (!datalist) return; 

    datalist.innerHTML = ''; 

    estoque.forEach(produto => {
        const option = document.createElement('option');
        option.value = produto.nome; 
        datalist.appendChild(option);
    });
}

function carregarEstoque() {
    const tabela = document.getElementById('tabela-estoque');
    
    if (!tabela) {
        console.error("Erro: Elemento 'tabela-estoque' não encontrado. Verifique o ID no HTML.");
        return; 
    }

    tabela.innerHTML = ''; 

    estoque.forEach(produto => {
        const linha = tabela.insertRow();
        const estaBaixo = produto.quantidade < produto.minimo;

        if (estaBaixo) {
            linha.classList.add('estoque-baixo');
        }

        linha.insertCell(0).textContent = produto.nome;
        linha.insertCell(1).textContent = produto.quantidade;
        linha.insertCell(2).textContent = produto.minimo;
        
        linha.insertCell(3).textContent = estaBaixo ? 'Baixo!' : 'OK';
        
        const dataOriginal = produto.ultimaCompra; 
        const dataObjeto = new Date(dataOriginal);
        const dataFormatada = dataObjeto.toLocaleDateString('pt-BR', {timeZone: 'UTC'}); 

        linha.insertCell(4).textContent = dataFormatada; 

        const cellAcao = linha.insertCell(5); 
        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-excluir';
        btnExcluir.onclick = () => removerProduto(produto.nome);
        cellAcao.appendChild(btnExcluir);
    });

    carregarDatalist();

    salvarEstoque();
}

// ====================================================================
// Funcionalidades
// ====================================================================

// FUNÇÃO CADASTRO NOVO (usada em cadastro.html)
function cadastrarNovoProduto() {
    const nome = document.getElementById('nome-novo').value.trim();
    const quantidade = parseInt(document.getElementById('quantidade-inicial').value) || 0; 
    const minimo = parseInt(document.getElementById('minimo-novo').value) || 0;
    
    const dataAtual = new Date().toISOString().split('T')[0];

    const itemExiste = estoque.some(p => p.nome.toLowerCase() === nome.toLowerCase());

    if (itemExiste) {
        alert(`O item "${nome}" já existe. Volte à tela principal para dar entrada no estoque.`);
        return;
    } 
    
    estoque.push({ nome, quantidade, minimo, ultimaCompra: dataAtual });
    alert(`Novo produto "${nome}" cadastrado com sucesso!`);

    document.getElementById('form-cadastro-novo').reset();
    
    // Salva os dados para que o novo item apareça na tela principal
    salvarEstoque();
}

// FUNÇÃO ENTRADA DE ESTOQUE (usada em index.html)
function darEntradaEstoque() {
    const nome = document.getElementById('nome-entrada').value.trim();
    const quantidade = parseInt(document.getElementById('quantidade-entrada').value) || 0; 
    
    const dataAtual = new Date().toISOString().split('T')[0];

    const indice = estoque.findIndex(p => p.nome.toLowerCase() === nome.toLowerCase());

    if (indice === -1) {
        alert(`O item "${nome}" não foi encontrado. Cadastre-o na página de 'Novo Item'.`);
        return;
    }
    
    estoque[indice].quantidade += quantidade;
    estoque[indice].ultimaCompra = dataAtual; 
    alert(`Entrada de ${quantidade} adicionada ao estoque de "${nome}". Total atual: ${estoque[indice].quantidade}.`);

    document.getElementById('form-entrada-estoque').reset();
    carregarEstoque();
}


function buscarProduto() {
    const termo = document.getElementById('campo-busca').value.toLowerCase();
    const linhas = document.querySelectorAll('#tabela-estoque tr');
    
    linhas.forEach(linha => {
        const nomeProduto = linha.cells[0].textContent.toLowerCase();
        linha.style.display = nomeProduto.includes(termo) ? '' : 'none';
    });
}

function mostrarAlertaMinimo() {
    const baixoEstoque = estoque.filter(p => p.quantidade < p.minimo);

    if (baixoEstoque.length === 0) {
        alert("Nenhum item com estoque abaixo do mínimo. Tudo OK!");
        return;
    }
    
    localStorage.setItem('itensBaixoEstoque', JSON.stringify(baixoEstoque));
    window.location.href = 'alerta.html'; 
}

function removerProduto(nome) {
    estoque = estoque.filter(p => p.nome.toLowerCase() !== nome.toLowerCase());
    alert(`Produto "${nome}" removido do estoque (Simulação).`);
    carregarEstoque();
}

// ====================================================================
// Inicialização do Protótipo (Ajustada para funcionar em ambas as páginas)
// ====================================================================

document.addEventListener('DOMContentLoaded', function() {
    
    // Verifica se estamos na página principal (index.html)
    if (document.getElementById('entrada-estoque')) {
        carregarEstoque(); // Carrega a tabela e o datalist (autocomplete)
        
        // Conecta o formulário de entrada
        const formEntrada = document.getElementById('form-entrada-estoque');
        if (formEntrada) {
            formEntrada.addEventListener('submit', function(e) {
                e.preventDefault();
                darEntradaEstoque();
            });
        }
    } 
    
    // Verifica se estamos na página de cadastro (cadastro.html)
    else if (document.getElementById('cadastro-novo')) {
        // Conecta o formulário de cadastro
        const formNovo = document.getElementById('form-cadastro-novo');
        if (formNovo) {
            formNovo.addEventListener('submit', function(e) {
                e.preventDefault();
                cadastrarNovoProduto();
            });
        }
    }

    // Se a página for alerta.html, a lógica de inicialização está embutida naquele HTML.
});