// --- DADOS MOCKADOS ---
const cardapio = [
    { id: 1, nome: 'Bolo de Macaxeira', preco: 12.00, unidadeId: 2, icone: '🍰', descricao: 'Artesanal, receita de família', badge: 'Disponível nesta unidade' },
    { id: 2, nome: 'Tapioca Recheada...', preco: 15.00, unidadeId: 1, icone: '🌮', descricao: 'Goma fina peneirada na hora', badge: 'Disponível' },
    { id: 3, nome: 'Carne de Sol com...', preco: 38.00, unidadeId: 1, icone: '🥩', descricao: 'Servida com manteiga de garrafa', badge: 'Disponível' },
    { id: 4, nome: 'Acarajé Completo...', preco: 25.00, unidadeId: 1, icone: '🍤', descricao: 'Vatapá, caruru e camarão', badge: 'Disponível' }
];

let pontosCliente = 300;
let pedidoAtivo = false;
let carrinho = [];
let descontoAtivo = false;

// --- FUNÇÕES DE NAVEGAÇÃO ---
function navegarPara(idTela) {
    document.querySelectorAll('.screen').forEach(tela => tela.classList.remove('active'));
    document.getElementById(idTela).classList.add('active');

    // Reseta/esconde o erro do carrinho sempre que mudar de tela
    const erroCarrinho = document.getElementById('erro-carrinho');
    if (erroCarrinho) {
        erroCarrinho.style.display = 'none';
        erroCarrinho.innerText = '';
    }
    
    if (idTela === 'screen-home') renderizarCardapio();
    if (idTela === 'screen-cart') renderizarCarrinho();
}

// --- FUNÇÃO PARA MOSTRAR/ESCONDER ERROS ---
function validarCampo(idValor, idErro) {
    const valor = document.getElementById(idValor).value.trim();
    const erroBox = document.getElementById(idErro);
    
    if (valor === '') {
        erroBox.style.display = 'block';
        return false;
    } else {
        erroBox.style.display = 'none';
        return true;
    }
}

// --- LÓGICA TELA DE LOGIN ---
function fazerLogin() {
    const emailOk = validarCampo('login-email', 'erro-login-email');
    const senhaOk = validarCampo('login-senha', 'erro-login-senha');
    
    const lgpdChecked = document.getElementById('lgpd-check').checked;
    const erroLgpd = document.getElementById('erro-lgpd');
    
    if (!lgpdChecked) {
        erroLgpd.style.display = 'block';
    } else {
        erroLgpd.style.display = 'none';
    }

    if (emailOk && senhaOk && lgpdChecked) {
        navegarPara('screen-home');
    }
}

// --- LÓGICA TELA DE CADASTRO ---
function fazerCadastro() {
const nomeOk = validarCampo('cad-nome', 'erro-cad-nome');
    const emailOk = validarCampo('cad-email', 'erro-cad-email');
    const senhaOk = validarCampo('cad-senha', 'erro-cad-senha');

    const lgpdChecked = document.getElementById('cad-lgpd-check').checked;
    const erroLgpd = document.getElementById('erro-cad-lgpd');
    
    if (!lgpdChecked) {
        erroLgpd.style.display = 'block';
    } else {
        erroLgpd.style.display = 'none';
    }

    if (nomeOk && emailOk && senhaOk && lgpdChecked) {
        navegarPara('screen-home');
    }
}

// --- LÓGICA TELA 2 (HOME) ---
function renderizarCardapio() {
    const unidadeAtual = parseInt(document.getElementById('unidade-select').value);
    const lista = document.getElementById('lista-produtos');
    lista.innerHTML = '';

    const produtosFiltrados = cardapio.filter(p => p.unidadeId === unidadeAtual);

    produtosFiltrados.forEach(produto => {
        lista.innerHTML += `
            <div class="menu-item-card">
                <div class="menu-info">
                    <div class="menu-icon-box">${produto.icone}</div>
                    <div class="menu-details">
                        <div class="menu-title-price">
                            <h4>${produto.nome}</h4>
                            <span class="menu-price">R$ ${produto.preco.toFixed(2).replace('.', ',')}</span>
                        </div>
                        <p class="menu-desc">${produto.descricao}</p>
                        <span class="menu-badge">${produto.badge}</span>
                    </div>
                </div>
                <button class="btn-add-circle" onclick="adicionarAoCarrinho(${produto.id})">+</button>
            </div>
        `;
    });
    atualizarBarraCarrinho();
}

function adicionarAoCarrinho(idProduto) {
    const produto = cardapio.find(p => p.id === idProduto);
    carrinho.push(produto);
    atualizarBarraCarrinho();

    eventosBotaoFeedback(idProduto);
}

function atualizarBarraCarrinho() {
    const barra = document.getElementById('barra-carrinho');
    
    // Se a barra flutuante não existir na tela atual, encerra a função sem dar erro
    if (!barra) return; 

    if (carrinho.length > 0) {
        barra.classList.add('visible');
        const qtdItens = document.getElementById('qtd-itens');
        const totalBarra = document.getElementById('total-barra');
        
        if (qtdItens) qtdItens.innerText = `${carrinho.length} itens`;
        if (totalBarra) totalBarra.innerText = `Total: R$ ${calcularTotal().toFixed(2).replace('.', ',')}`;
    } else {
        barra.classList.remove('visible');
    }
}

function eventosBotaoFeedback(idProduto) {
    // Localiza todos os botões de adicionar e identifica o do produto (simples via seletor ou DOM)
    const botoes = document.querySelectorAll('.btn-add-circle');
    botoes.forEach(btn => {
        // Se o botão pertence ao produto correspondente (através do onclick string)
        if (btn.getAttribute('onclick').includes(`(${idProduto})`)) {
            const textoOriginal = btn.innerText;
            btn.innerText = '✓';
            btn.classList.add('success');
            setTimeout(() => {
                btn.innerText = '+';
                btn.classList.remove('success');
            }, 800);
        }
    });
}

// --- LÓGICA TELA DE FIDELIDADE ---
function abrirFidelidade() {
    document.getElementById('saldo-pontos').innerText = pontosCliente;
    navegarPara('screen-loyalty');
}

// --- LÓGICA TELA 3 (CARRINHO E FIDELIDADE) ---
function calcularTotal() {
    let subtotal = carrinho.reduce((soma, item) => soma + item.preco, 0);
    return descontoAtivo ? subtotal * 0.9 : subtotal; 
}

function renderizarCarrinho() {
    const listaCarrinho = document.getElementById('itens-carrinho');
    listaCarrinho.innerHTML = '';
    
    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = '<p style="color: #666;">Carrinho vazio.</p>';
    } else {
        carrinho.forEach(item => {
            listaCarrinho.innerHTML += `
                <div class="cart-item">
                    <span>${item.nome}</span>
                    <strong>R$ ${item.preco.toFixed(2).replace('.', ',')}</strong>
                </div>
            `;
        });
    }
    
    document.getElementById('total-carrinho').innerText = `R$ ${calcularTotal().toFixed(2).replace('.', ',')}`;
}

function aplicarDesconto() {
    const erroCarrinho = document.getElementById('erro-carrinho');
    
    if (!descontoAtivo && carrinho.length > 0) {
        if (pontosCliente >= 200) {
            pontosCliente -= 200; // Subtrai os 200 pontos
            descontoAtivo = true;
            if (erroCarrinho) erroCarrinho.style.display = 'none'; // Limpa o erro se houver
            renderizarCarrinho();
        } else {
            if (erroCarrinho) {
                erroCarrinho.innerText = '⚠ Você precisa de no mínimo 200 pontos para aplicar o desconto.';
                erroCarrinho.style.display = 'block';
            }
        }
    }
}

// --- LÓGICA TELA 4 E 5 (PAGAMENTO E STATUS) ---
function iniciarPagamento() {
    const erroCarrinho = document.getElementById('erro-carrinho');

    if (carrinho.length === 0) {
        if (erroCarrinho) {
            erroCarrinho.innerText = '⚠ Adicione itens antes de pagar.';
            erroCarrinho.style.display = 'block';
        }
        return;
    }
    
    // Oculta mensagem de erro caso estivesse visível e prossegue
    if (erroCarrinho) erroCarrinho.style.display = 'none';
    navegarPara('screen-payment');
    
    setTimeout(() => {
        // Calcula o subtotal bruto para gerar pontos
        let subtotalBruto = carrinho.reduce((soma, item) => soma + item.preco, 0);
        let pontosGanhos = Math.floor(subtotalBruto);
        
        pontosCliente += pontosGanhos; // Soma os novos pontos ganhos
        
        // Reseta o carrinho e o desconto aplicado para o próximo pedido
        carrinho = [];
        descontoAtivo = false;
        atualizarBarraCarrinho();
        
        const btnDesconto = document.getElementById('btn-desconto');
        if (btnDesconto) {
            btnDesconto.innerText = 'Usar 200 pontos para 10% OFF';
            btnDesconto.disabled = false;
        }

        pedidoAtivo = true; 
        navegarPara('screen-status');
        verStatus(); 
    }, 3000);
}

// Volta para o menu limpando o carrinho, mas mantendo o usuário logado
function voltarParaMenu() {
    carrinho = [];
    descontoAtivo = false;
    atualizarBarraCarrinho();
    document.getElementById('btn-desconto').innerText = 'Usar 200 pontos para 10% OFF';
    document.getElementById('btn-desconto').disabled = false;
    
    navegarPara('screen-home');
}

// Limpa todos os dados e volta para a tela de login
function fazerLogout() {
    carrinho = [];
    pedidoAtivo = false;
    atualizarBarraCarrinho();
    document.getElementById('login-email').value = '';
    document.getElementById('login-senha').value = '';
    navegarPara('screen-login');
}

// Verifica se existe um pedido para mostrar a tela de status
function verStatus() {
    const container = document.getElementById('conteudo-status');
    
    if (!pedidoAtivo) {
        // Exibe tela amigável quando não há pedido
        container.innerHTML = `
            <div style="font-size: 50px; margin-bottom: 15px;">📦</div>
            <h2 style="color: var(--text-dark); margin-bottom: 10px;">Nenhum pedido em andamento</h2>
            <p style="color: var(--text-light); font-size: 14px; margin-bottom: 25px;">Faça um pedido no cardápio para acompanhar o status em tempo real aqui.</p>
            <button class="btn btn-primary" onclick="navegarPara('screen-home')" style="max-width: 250px;">Ver Cardápio</button>
        `;
    } else {
        // Exibe o status ativo normal
        container.innerHTML = `
            <div class="success-icon">✓</div>
            <h2 style="color: var(--text-dark);">Pedido Confirmado!</h2>
            <div class="timeline" style="width: 100%;">
                <h4 style="margin-bottom: 15px;">Status atual:</h4>
                <p class="active">🟠 Recebido pela cozinha</p>
                <p>⚪ Em Preparo</p>
                <p>⚪ Pronto para Retirada</p>
            </div>
            <button class="btn btn-primary" onclick="navegarPara('screen-home')">Voltar ao Cardápio</button>
        `;
    }
    
    navegarPara('screen-status');
}