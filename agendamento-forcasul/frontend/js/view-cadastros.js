function abrirModalCadastros() {
    renderizarListaCadastros();
    abrirModal("modalCadastros");
}

function renderizarListaCadastros() {
    const cont = document.getElementById("listaCadastrosCaminhoes");
    cont.innerHTML = CONFIG.CAMINHOES.map((cam, idx) => {
        const senhaAtual = CONFIG.SENHAS_MOTORISTAS[cam] || "";
        return `
            <div class="item-box" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:10px; padding:10px; border:1px solid #1e4072; border-radius:8px;">
                <div style="flex:2; min-width:140px;">
                    <label style="font-size:11.5px; color:#7dd3fc; display:block; margin-bottom:2px;">Nome do Caminhão</label>
                    <input type="text" class="inp-cad-nome" value="${cam}" placeholder="Ex: CAM_CFS01GGA" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
                </div>
                <div style="flex:1; min-width:100px;">
                    <label style="font-size:11.5px; color:#4ade80; display:block; margin-bottom:2px;">Senha Motorista</label>
                    <input type="text" class="inp-cad-senha" value="${senhaAtual}" placeholder="Senha" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
                </div>
                <button type="button" onclick="removerLinhaCadastro(this)" title="Remover caminhão"
                        style="background:#991b1b; color:#fff; border:none; padding:8px 11px; border-radius:6px; cursor:pointer; margin-top:14px;">
                    🗑️
                </button>
            </div>
        `;
    }).join("");
}

function adicionarLinhaCadastro() {
    const cont = document.getElementById("listaCadastrosCaminhoes");
    const div = document.createElement("div");
    div.className = "item-box";
    div.style.cssText = "display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:10px; padding:10px; border:1px solid #1e4072; border-radius:8px;";
    div.innerHTML = `
        <div style="flex:2; min-width:140px;">
            <label style="font-size:11.5px; color:#7dd3fc; display:block; margin-bottom:2px;">Nome do Caminhão</label>
            <input type="text" class="inp-cad-nome" value="" placeholder="Novo caminhão" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
        </div>
        <div style="flex:1; min-width:100px;">
            <label style="font-size:11.5px; color:#4ade80; display:block; margin-bottom:2px;">Senha Motorista</label>
            <input type="text" class="inp-cad-senha" value="" placeholder="Senha" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
        </div>
        <button type="button" onclick="removerLinhaCadastro(this)" title="Remover caminhão"
                style="background:#991b1b; color:#fff; border:none; padding:8px 11px; border-radius:6px; cursor:pointer; margin-top:14px;">
            🗑️
        </button>
    `;
    cont.appendChild(div);
}

function removerLinhaCadastro(btn) {
    const linhas = document.querySelectorAll("#listaCadastrosCaminhoes .item-box");
    if (linhas.length <= 1) {
        return alert("É necessário manter pelo menos 1 caminhão cadastrado.");
    }
    btn.closest(".item-box").remove();
}

async function salvarCadastrosCaminhoes(e) {
    e.preventDefault();
    const nomesEls = document.querySelectorAll(".inp-cad-nome");
    const senhasEls = document.querySelectorAll(".inp-cad-senha");

    const novosCaminhoes = [];
    const novasSenhas = {};

    for (let i = 0; i < nomesEls.length; i++) {
        const nome = nomesEls[i].value.trim();
        const senha = senhasEls[i].value.trim();
        if (!nome || !senha) {
            return alert("Preencha o nome e a senha de todos os caminhões!");
        }
        if (novosCaminhoes.includes(nome)) {
            return alert("Existem dois caminhões com o mesmo nome: " + nome);
        }
        novosCaminhoes.push(nome);
        novasSenhas[nome] = senha;
    }

    const btn = document.getElementById("btnSalvarCadastros");
    btn.disabled = true;
    btn.innerText = "⏳ Salvando no Google Drive...";

    try {
        CONFIG.CAMINHOES = novosCaminhoes;
        CONFIG.SENHAS_MOTORISTAS = novasSenhas;

        await StorageService.salvarConfigRemota({
            CAMINHOES: novosCaminhoes,
            SENHAS_MOTORISTAS: novasSenhas,
            SENHA_ADM: CONFIG.SENHA_ADM
        });

        atualizarInterfacesCaminhoes();
        fecharModal("modalCadastros");
        alert("✅ Nomes e senhas dos caminhões atualizados com sucesso!");
    } catch (erro) {
        alert("Erro ao salvar configurações: " + erro);
    } finally {
        btn.disabled = false;
        btn.innerText = "💾 Salvar Alterações";
    }
}
