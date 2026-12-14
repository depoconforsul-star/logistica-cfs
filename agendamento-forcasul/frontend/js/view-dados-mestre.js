function abrirModalLoginAdm() {
    document.getElementById("inpSenhaAdm").value = "";
    abrirModal("modalSenhaAdm");
}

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
    document.getElementById("containerDisputasAdm").innerHTML = `<p style="color:#00aeef;">⏳ Carregando disputas...</p>`;
    document.getElementById("containerGeralAdm").innerHTML = `<p style="color:#00aeef;">⏳ Carregando agendamentos...</p>`;
    const todos = await StorageService.listarTodos();
    renderizarDisputasAdm(todos);
    renderizarTabelaGeralAdm(todos);
}

function renderizarDisputasAdm(todos) {
    const cont = document.getElementById("containerDisputasAdm");
    const emDisputa = todos.filter(x => x.status === "EM DISPUTA");

    if (emDisputa.length === 0) {
        cont.innerHTML = `<p style="color:#cbd5e1; font-size:13.5px;">✅ Nenhuma disputa pendente no momento.</p>`;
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
            <div style="border:1.5px solid #f58220; background:#081a36; padding:14px; border-radius:10px; margin-bottom:14px;">
                <div style="color:#f58220; font-size:15px; font-weight:bold; margin-bottom:10px; border-bottom:1px solid #1e4072; padding-bottom:6px;">
                    🚛 ${ref.caminhao} — ${ref.diaLabel} | ⏰ ${ref.horario}
                </div>
                <div style="display:flex; flex-direction:column; gap:10px;">
                    ${lista.map(cand => `
                        <div style="background:#13315c; color:#f8fafc; padding:12px; border-radius:8px; border:1px solid #1e4072; line-height:1.5;">
                            <div style="font-size:14.5px; margin-bottom:4px;">
                                👤 <b>Encarregado:</b> <span style="color:#00aeef; font-weight:bold;">${cand.encarregado}</span>
                            </div>
                            <div style="font-size:13px; color:#e2e8f0;">
                                ⚡ <b>Prioridade:</b> ${cand.prioridade} &nbsp;|&nbsp;
                                ⚖️ <b>Peso:</b> ${cand.pesoCarga} &nbsp;|&nbsp;
                                📦 <b>Ocupação:</b> ${cand.tipoCarga}
                            </div>
                            <div style="font-size:13px; color:#7dd3fc;">
                                📍 <b>Trajeto:</b> ${cand.origem || '-'} ➔ ${cand.destino || '-'}
                            </div>
                            ${cand.observacao ? `<div style="font-size:12.5px; color:#cbd5e1; margin-top:4px;">📝 <b>Obs:</b> ${cand.observacao}</div>` : ""}
                            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
                                <button type="button" class="btn-submit btn-green btn-sm" onclick="decidirVencedorAdm('${cand.id}', this)">
                                    ✅ Aprovar Solicitante
                                </button>
                                <button type="button" class="btn-submit btn-red btn-sm" onclick="reprovarCandidatoAdm('${cand.id}', this)">
                                    ❌ Reprovar
                                </button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }).join("");
}

async function decidirVencedorAdm(idVencedor, btnEl) {
    if (!confirm("Confirmar este solicitante como vencedor da disputa?")) return;
    btnEl.disabled = true;
    btnEl.innerText = "⏳ Aguarde...";
    await StorageService.aprovarDisputa(idVencedor);
    alert("✅ Disputa resolvida! O vencedor foi aprovado e o horário está reservado.");
    renderizarDadosMestre();
}

async function reprovarCandidatoAdm(idAlvo, btnEl) {
    if (!confirm("Deseja reprovar e remover este solicitante da disputa?")) return;
    btnEl.disabled = true;
    btnEl.innerText = "⏳ Aguarde...";
    await StorageService.reprovarDisputa(idAlvo);
    alert("❌ Solicitante reprovado.");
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
        cont.innerHTML = `<p style="color:#cbd5e1; font-size:13px;">Nenhum agendamento encontrado.</p>`;
        return;
    }

    cont.innerHTML = ativos.map(item => `
        <div class="item-box" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="line-height:1.45;">
                <strong style="color:#00aeef;">🚛 ${item.caminhao} | ${item.diaLabel} [${item.horario}]</strong>
                <span style="background:#06152d; padding:2px 8px; border-radius:4px; font-size:11.5px; margin-left:6px;">${item.status}</span><br>
                <small style="color:#e2e8f0;">
                    <b>Encarregado:</b> ${item.encarregado} | <b>Prio:</b> ${item.prioridade} | <b>Peso:</b> ${item.pesoCarga} | <b>Ocupação:</b> ${item.tipoCarga}<br>
                    <b>Trajeto:</b> ${item.origem || '-'} ➔ ${item.destino || '-'}
                </small>
            </div>
            <button type="button" class="btn-submit btn-red btn-sm"
                onclick="resetarSlotAdm('${item.caminhao}', '${item.semanaId}', '${item.diaLabel}', '${item.horario}', this)">
                🗑️ Resetar Horário (Deixar 100% Vago)
            </button>
        </div>
    `).join("");
}

async function resetarSlotAdm(caminhao, semanaId, diaLabel, horario, btnEl) {
    if (!confirm(`Apagar agendamento de ${caminhao} (${diaLabel} - ${horario}) e deixá-lo 100% VAGO?`)) return;
    btnEl.disabled = true;
    btnEl.innerText = "⏳ Resetando...";
    await StorageService.resetarHorario(caminhao, semanaId, diaLabel, horario);
    alert("🟢 Horário resetado! Está 100% vago novamente.");
    renderizarDadosMestre();
}
