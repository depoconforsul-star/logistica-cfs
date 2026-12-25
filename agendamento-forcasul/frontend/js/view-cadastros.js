const TIPOS_FROTA = [
    { icone: "🚛", label: "Caminhão Basculante" },
    { icone: "🚛🦾🏗️", label: "Munck" },
    { icone: "🚛🪁🛢️", label: "Caminhão Pipa" },
    { icone: "🚛⛽", label: "Comboio / Abastecimento" },
    { icone: "🚜🦾🥄", label: "Escavadeira" },
    { icone: "🚜🥄", label: "Motoniveladora (Patrol)" },
    { icone: "🚜🥖", label: "Rolo Compactador" },
    { icone: "🚜🍴📦", label: "Empilhadeira" }
];

function extrairIconeETag(valorCompleto) {
    for (const item of TIPOS_FROTA) {
        const prefixoComNome = `${item.icone} ${item.label} — `;
        if (valorCompleto.startsWith(prefixoComNome)) {
            return { icone: item.icone, tag: valorCompleto.slice(prefixoComNome.length).trim() };
        }
        if (valorCompleto.startsWith(item.icone + " ")) {
            return { icone: item.icone, tag: valorCompleto.slice(item.icone.length + 1).trim() };
        }
    }
    return { icone: "🚛", tag: valorCompleto.trim() };
}

function gerarOpcoesSelectFrota(iconeSelecionado) {
    return TIPOS_FROTA.map(t => 
        `<option value="${t.icone}" ${t.icone === iconeSelecionado ? "selected" : ""}>${t.icone} — ${t.label}</option>`
    ).join("");
}

function abrirModalCadastros() {
    renderizarListaCadastros();
    abrirModal("modalCadastros");
}

function renderizarListaCadastros() {
    const cont = document.getElementById("listaCadastrosCaminhoes");
    cont.innerHTML = CONFIG.CAMINHOES.map(cam => {
        const senhaAtual = CONFIG.SENHAS_MOTORISTAS[cam] || "";
        const { icone, tag } = extrairIconeETag(cam);
        return `
            <div class="item-box" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:10px; padding:10px; border:1px solid #1e4072; border-radius:8px;">
                <div style="flex:1.5; min-width:150px;">
                    <label style="font-size:11.5px; color:#fbbf24; display:block; margin-bottom:2px;">Tipo de Equipamento</label>
                    <select class="inp-cad-icone" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
                        ${gerarOpcoesSelectFrota(icone)}
                    </select>
                </div>
                <div style="flex:1.5; min-width:130px;">
                    <label style="font-size:11.5px; color:#7dd3fc; display:block; margin-bottom:2px;">TAG / Placa</label>
                    <input type="text" class="inp-cad-nome" value="${tag}" placeholder="Ex: ESC-01 ou CFS01" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
                </div>
                <div style="flex:1; min-width:95px;">
                    <label style="font-size:11.5px; color:#4ade80; display:block; margin-bottom:2px;">Senha Operador</label>
                    <input type="text" class="inp-cad-senha" value="${senhaAtual}" placeholder="Senha" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
                </div>
                <button type="button" onclick="removerLinhaCadastro(this)" title="Remover equipamento"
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
        <div style="flex:1.5; min-width:150px;">
            <label style="font-size:11.5px; color:#fbbf24; display:block; margin-bottom:2px;">Tipo de Equipamento</label>
            <select class="inp-cad-icone" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
                ${gerarOpcoesSelectFrota("🚛")}
            </select>
        </div>
        <div style="flex:1.5; min-width:130px;">
            <label style="font-size:11.5px; color:#7dd3fc; display:block; margin-bottom:2px;">TAG / Placa</label>
            <input type="text" class="inp-cad-nome" value="" placeholder="Digite a TAG" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
        </div>
        <div style="flex:1; min-width:95px;">
            <label style="font-size:11.5px; color:#4ade80; display:block; margin-bottom:2px;">Senha Operador</label>
            <input type="text" class="inp-cad-senha" value="" placeholder="Senha" style="width:100%; padding:8px; border-radius:6px; border:1px solid #334155; background:#081a36; color:#fff;">
        </div>
        <button type="button" onclick="removerLinhaCadastro(this)" title="Remover equipamento"
                style="background:#991b1b; color:#fff; border:none; padding:8px 11px; border-radius:6px; cursor:pointer; margin-top:14px;">
            🗑️
        </button>
    `;
    cont.appendChild(div);
}

function removerLinhaCadastro(btn) {
    const linhas = document.querySelectorAll("#listaCadastrosCaminhoes .item-box");
    if (linhas.length <= 1) return alert("É necessário manter pelo menos 1 equipamento cadastrado.");
    btn.closest(".item-box").remove();
}

async function salvarCadastrosCaminhoes(e) {
    e.preventDefault();
    const iconesEls = document.querySelectorAll(".inp-cad-icone");
    const nomesEls = document.querySelectorAll(".inp-cad-nome");
    const senhasEls = document.querySelectorAll(".inp-cad-senha");
    const novosCaminhoes = [], novasSenhas = {};

    for (let i = 0; i < nomesEls.length; i++) {
        const icone = iconesEls[i].value;
        const tipoObj = TIPOS_FROTA.find(t => t.icone === icone);
        const nomeTipo = tipoObj ? tipoObj.label : "";
        const tag = nomesEls[i].value.trim();
        const senha = senhasEls[i].value.trim();
        if (!tag || !senha) return alert("Preencha a TAG e a senha de todos os equipamentos!");
        
        const nomeFinal = `${icone} ${nomeTipo} — ${tag}`;
        if (novosCaminhoes.includes(nomeFinal)) return alert("Equipamento duplicado: " + nomeFinal);
        novosCaminhoes.push(nomeFinal);
        novasSenhas[nomeFinal] = senha;
    }

    const btn = document.getElementById("btnSalvarCadastros");
    btn.disabled = true; btn.innerText = "⏳ Salvando no Google Drive...";
    try {
        CONFIG.CAMINHOES = novosCaminhoes;
        CONFIG.SENHAS_MOTORISTAS = novasSenhas;
        await StorageService.salvarConfigRemota({ CAMINHOES: novosCaminhoes, SENHAS_MOTORISTAS: novasSenhas, SENHA_ADM: CONFIG.SENHA_ADM });
        atualizarInterfacesCaminhoes();
        fecharModal("modalCadastros");
        alert("✅ Frota e senhas atualizadas com sucesso!");
    } catch (erro) { alert("Erro ao salvar configurações: " + erro); } 
    finally { btn.disabled = false; btn.innerText = "💾 Salvar Alterações"; }
}
