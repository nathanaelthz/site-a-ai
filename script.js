// Banco de dados dos produtos
const produtos = [
    { id: 1, categoria: 'tradicional', nome: 'Açaí Puro Ninja', preco: 12.00, desc: 'Açaí batido na hora, textura cremosa.', img: 'https://img.cdndsgni.com/preview/10022519.jpg' },
    { id: 2, categoria: 'especial', nome: 'Açaí Trufado', preco: 22.00, desc: 'Açaí com camadas de brigadeiro e leite ninho.', img: 'https://instadelivery-public.nyc3.cdn.digitaloceanspaces.com/itens/17522909166871d664e4c50_75_75.jpeg' },
    { id: 3, categoria: 'especial', nome: 'Barca de Açaí', preco: 45.00, desc: '700ml de açaí + 5 complementos inclusos.', img: 'https://a-static.mlcdn.com.br/800x600/embalagem-barca-sushi-e-acai-grande-oriental-galvanotek-5-un/udlandia/udgo930/2b3884acc727e524e5f0f4d4fd0ca54d.jpeg' },
    { id: 4, categoria: 'bebidas', nome: 'Suco de Açaí', preco: 10.00, desc: 'Refrescante e energético (500ml).', img: 'https://img.freepik.com/fotos-premium/suco-de-acai-em-superficie-branca_70216-6883.jpg' }
];

let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
let produtoAtual = null;
let qtdAtual = 1;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderizarProdutos(produtos);
    atualizarResumoCarrinho();
});

// Renderizar cards na tela
function renderizarProdutos(lista) {
    const grid = document.getElementById('lista-produtos');
    grid.innerHTML = lista.map(p => `
        <div class="card-produto" onclick="abrirModal(${p.id})">
            <img src="${p.img}" alt="${p.nome}">
            <div class="card-info">
                <h3>${p.nome}</h3>
                <p>${p.desc}</p>
                <span class="price">A partir de R$ ${p.preco.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

// Filtros
function filtrar(cat) {
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (cat === 'todos') return renderizarProdutos(produtos);
    const filtrados = produtos.filter(p => p.categoria === cat);
    renderizarProdutos(filtrados);
}

// Lógica do Modal
function abrirModal(id) {
    produtoAtual = produtos.find(p => p.id === id);
    qtdAtual = 1;
    document.getElementById('qtd-modal').innerText = qtdAtual;
    
    document.getElementById('modal-detalhes').innerHTML = `
        <img src="${produtoAtual.img}" style="width:100%; border-radius:15px; height: 150px; object-fit: cover;">
        <h2 style="margin-top:15px">${produtoAtual.nome}</h2>
        <p style="color:#888">${produtoAtual.desc}</p>
    `;
    
    atualizarPrecoModal();
    document.getElementById('modal-produto').style.display = 'block';
}

function fecharModal() {
    document.getElementById('modal-produto').style.display = 'none';
}

function alterarQtd(valor) {
    qtdAtual = Math.max(1, qtdAtual + valor);
    document.getElementById('qtd-modal').innerText = qtdAtual;
    atualizarPrecoModal();
}

function atualizarPrecoModal() {
    const tamanhoBase = parseFloat(document.querySelector('input[name="tamanho"]:checked').value);
    const total = tamanhoBase * qtdAtual;
    document.getElementById('btn-confirmar-add').innerText = `Adicionar R$ ${total.toFixed(2)}`;
}

// Escutar mudança de tamanho para atualizar preço
document.getElementById('opcoes-tamanho').addEventListener('change', atualizarPrecoModal);

// Carrinho
document.getElementById('btn-confirmar-add').onclick = () => {
    const tamanhoRad = document.querySelector('input[name="tamanho"]:checked');
    const complementos = Array.from(document.querySelectorAll('.options-grid input:checked')).map(i => i.value);
    
    const item = {
        nome: produtoAtual.nome,
        tamanho: tamanhoRad.getAttribute('data-label'),
        precoUnit: parseFloat(tamanhoRad.value),
        qtd: qtdAtual,
        complementos: complementos
    };
    
    carrinho.push(item);
    salvarCarrinho();
    fecharModal();
    atualizarResumoCarrinho();
};

function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function atualizarResumoCarrinho() {
    const summary = document.getElementById('cart-summary');
    if (carrinho.length > 0) {
        summary.style.display = 'flex';
        const total = carrinho.reduce((acc, item) => acc + (item.precoUnit * item.qtd), 0);
        const itensCount = carrinho.reduce((acc, item) => acc + item.qtd, 0);
        document.getElementById('cart-count').innerText = itensCount;
        document.getElementById('cart-total-value').innerText = total.toFixed(2);
    } else {
        summary.style.display = 'none';
    }
}

function toggleCart() {
    const modal = document.getElementById('modal-carrinho');
    if (modal.style.display === 'block') {
        modal.style.display = 'none';
    } else {
        renderizarItensCarrinho();
        modal.style.display = 'block';
    }
}

function renderizarItensCarrinho() {
    const container = document.getElementById('itens-carrinho');
    const totalTxt = document.getElementById('total-carrinho');
    
    container.innerHTML = carrinho.map((item, index) => `
        <div class="item-carrinho">
            <div>
                <strong>${item.qtd}x ${item.nome} (${item.tamanho})</strong><br>
                <small>${item.complementos.join(', ') || 'Sem adicionais'}</small>
            </div>
            <div style="text-align:right">
                R$ ${(item.precoUnit * item.qtd).toFixed(2)}<br>
                <span class="remove-btn" onclick="removerItem(${index})">Remover</span>
            </div>
        </div>
    `).join('');
    
    const total = carrinho.reduce((acc, item) => acc + (item.precoUnit * item.qtd), 0);
    totalTxt.innerText = `R$ ${total.toFixed(2)}`;
}

function removerItem(index) {
    carrinho.splice(index, 1);
    salvarCarrinho();
    renderizarItensCarrinho();
    atualizarResumoCarrinho();
}

// Finalização WhatsApp
function enviarWhatsapp() {
    let msg = "*PEDIDO AÇAITERIA MÃE E FILHO*\n\n";
    
    carrinho.forEach(item => {
        msg += `✅ *${item.qtd}x ${item.nome}*\n`;
        msg += `Tamanho: ${item.tamanho}\n`;
        if(item.complementos.length > 0) msg += `Adicionais: ${item.complementos.join(', ')}\n`;
        msg += `Subtotal: R$ ${(item.precoUnit * item.qtd).toFixed(2)}\n\n`;
    });
    
    const total = carrinho.reduce((acc, item) => acc + (item.precoUnit * item.qtd), 0);
    msg += `*TOTAL DO PEDIDO: R$ ${total.toFixed(2)}*`;
    
    const telefone = "5562999999999"; // Seu número aqui
    const url = `https://wa.me/${telefone}?text=${encodeURIComponent(msg)}`;
    
    window.open(url, '_blank');
    
    // Opcional: Limpar carrinho após pedido
    carrinho = [];
    salvarCarrinho();
    location.reload();
}