function abrirModalLoginAdm() { document.getElementById("inpSenhaAdm").value = ""; abrirModal("modalSenhaAdm"); }

function validarLoginAdm(e) {
    e.preventDefault();
    if (document.getElementById("inpSenhaAdm").value === CONFIG.SENHA_ADM) {
        fecharModal("modalSenhaAdm");
        navegarPara("screen-dados-mestre");
        renderizarDadosMestre();
    } else {
        alert("Senha dos Dados Mestre incorreta!");
    }
}

async function renderizarDadosMestre() {
    const todos = await StorageService.listarTodos();
    renderizarDisputasAdm(todos);
    renderizarTabelaGeralAdm(todos);
}

function renderizarDisputasAdm(todos) {
    const cont = document.getElementById("containerDisputasAdm");
    const emDisputa = todos.filter(x => x.status === "EM DISPUTA");

    if (emDisputa.length === 0) {
        cont.innerHTML = `<p style="color:#64748b; font-size:13px;">Nenhuma disputa pendente no momento.</p>`;
        return;
    }

    const grupos = {};
    emDisputa.forEach(item => {
        const chave = `${item.caminhao}__${item.semanaId}__${item.diaLabel}__${item.horario}`;
        if (!grupos[chave]) grupos[chave] = [];
        grupos[chave].push(item);
    });

    cont.innerHTML = Object.values(grupos).map(lista => {
        const ref = lista[0];
        return `
            <div class="item-box" style="border-left:4px solid var(--orange); background:#fffbeb;">
                <strong>🚛 ${ref.caminhao} — ${ref.diaLabel} [${ref.horario}]</strong>
                <div style="margin-top:8px; display:flex; flex-direction:column; gap:8px;">
                    ${lista.map(cand => `
                        <div style="background:white; padding:10px; border-radius:6px; border:1px solid #e2e8f0;">
                            <b>👤 Encarregado:</b> ${cand.encarregado}<br>
                            <b>⚡ Prioridade:</b> ${cand.prioridade} | <b>⚖️ Peso:</b> ${cand.pesoCarga} | <b>📦 Tipo:</b> ${cand.tipoCarga}<br>
                            ${cand.observacao ? `<small><b>Obs:</b> ${cand.observacao}</small><br>` : ""}
                            <button type="button" class="btn-submit btn-green btn-sm" style="margin-top:6px;" onclick="decidirVencedorAdm('${cand.id}')">
                                ✅ Aprovar este Solicitante
                            </button>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }).join("");
}

async function decidirVencedorAdm(idVencedor) {
    if (!confirm("Confirmar este solicitante como vencedor da disputa?")) return;
    await StorageService.aprovarDisputa(idVencedor);
    alert("✅ Disputa resolvida!");
    renderizarDadosMestre();
}

async function renderizarTabelaGeralAdm(listaPronta) {
    const todos = listaPronta || await StorageService.listarTodos();
    const filtroCam = document.getElementById("filtroAdmCaminhao").value;
    const filtroTxt = document.getElementById("filtroAdmTexto").value.toLowerCase();

    const ativos = todos.filter(x =>
        x.status !== "RECUSADO" &&
        (!filtroCam || x.caminhao === filtroCam) &&
        (!filtroTxt || x.encarregado.toLowerCase().includes(filtroTxt) || x.diaLabel.toLowerCase().includes(filtroTxt))
    );

    const cont = document.getElementById("containerGeralAdm");
    if (ativos.length === 0) {
        cont.innerHTML = `<p style="color:#64748b; font-size:13px;">Nenhum agendamento encontrado.</p>`;
        return;
    }

    cont.innerHTML = ativos.map(item => `
        <div class="item-box" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
                <strong>🚛 ${item.caminhao} | ${item.diaLabel} [${item.horario}]</strong> (${item.status})<br>
                <small><b>Encarregado:</b> ${item.encarregado} | <b>Prio:</b> ${item.prioridade} | <b>Peso:</b> ${item.pesoCarga} | <b>Tipo:</b> ${item.tipoCarga}</small>
            </div>
            <button type="button" class="btn-submit btn-red btn-sm"
                onclick="resetarSlotAdm('${item.caminhao}', '${item.semanaId}', '${item.diaLabel}', '${item.horario}')">
                🗑️ Resetar Horário (Deixar 100% Vago)
            </button>
        </div>
    `).join("");
}

async function resetarSlotAdm(caminhao, semanaId, diaLabel, horario) {
    if (!confirm(`Apagar agendamento de ${caminhao} (${diaLabel} - ${horario}) e deixar 100% VAGO?`)) return;
    await StorageService.resetarHorario(caminhao, semanaId, diaLabel, horario);
    alert("🟢 Horário resetado! Está 100% vago novamente.");
    renderizarDadosMestre();
}