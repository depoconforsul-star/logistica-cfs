let caminhaoSelecionadoAgenda = "";
let semanasCache = [];
let enviandoSolicitacao = false;

async function abrirAgendaCaminhao(caminhao) {
    caminhaoSelecionadoAgenda = caminhao;
    document.getElementById("agendaCaminhaoBadge").innerText = `🚛 ${caminhao}`;
    navegarPara("screen-agenda");

    if (semanasCache.length === 0) semanasCache = CalendarService.gerarSemanasOperacionais();
    const container = document.getElementById("listaSemanasContainer");
    container.innerHTML = semanasCache.map(sem => `
        <div class="week-item">
            <div class="week-header" onclick="toggleSemana('${sem.id}')">
                <span>📅 ${sem.titulo}</span>
                <span>▼</span>
            </div>
            <div id="body_${sem.id}" class="week-body hidden"></div>
        </div>
    `).join("");
}

async function toggleSemana(semanaId) {
    const bodyEl = document.getElementById(`body_${semanaId}`);
    if (!bodyEl.classList.contains("hidden")) {
        bodyEl.classList.add("hidden");
        return;
    }

    bodyEl.classList.remove("hidden");
    bodyEl.innerHTML = "<p style='padding:14px; color:#00aeef; font-weight:bold;'>⏳ Carregando horários...</p>";

    const semanaObj = semanasCache.find(s => s.id === semanaId);
    const todos = await StorageService.listarTodos();
    const doCaminhao = todos.filter(x => x.caminhao === caminhaoSelecionadoAgenda && x.semanaId === semanaId && x.status !== "RECUSADO");

    let html = `<table class="schedule-table"><thead><tr><th>Horário</th>`;
    semanaObj.dias.forEach(d => { html += `<th>${d.labelCompleto}</th>`; });
    html += `</tr></thead><tbody>`;

    CONFIG.HORARIOS.forEach(hora => {
        html += `<tr><td class="time-col">${hora}</td>`;
        semanaObj.dias.forEach(dia => {
            const pedidos = doCaminhao.filter(p => p.diaLabel === dia.labelCompleto && p.horario === hora);
            let classe = "slot-vago", texto = "🟢 VAGO", sub = "Clique para agendar";

            if (pedidos.length === 1 && pedidos[0].status === "APROVADO") {
                classe = "slot-ocupado";
                texto = `🔒 ${pedidos[0].encarregado}`;
                sub = `Prio: ${pedidos[0].prioridade} (Disputar)`;
            } else if (pedidos.length > 0) {
                classe = "slot-disputa";
                texto = `⚔️ EM DISPUTA (${pedidos.length})`;
                sub = "Clique para entrar";
            }

            html += `<td><button type="button" class="slot-btn ${classe}" onclick="abrirFormularioHorario('${semanaObj.id}', '${semanaObj.titulo}', '${dia.labelCompleto}', '${hora}', ${pedidos.length > 0})"><span>${texto}</span><small>${sub}</small></button></td>`;
        });
        html += `</tr>`;
    });

    html += `</tbody></table>`;
    bodyEl.innerHTML = html;
}

function abrirFormularioHorario(semanaId, semanaLabel, diaLabel, horario, temOcupacao) {
    enviandoSolicitacao = false;
    const form = document.getElementById("formSolicitacao");
    form.reset();

    const btnSubmit = form.querySelector("button[type='submit']");
    btnSubmit.disabled = false;
    btnSubmit.style.opacity = "1";
    btnSubmit.style.cursor = "pointer";
    btnSubmit.innerText = "Confirmar Solicitação";

    document.getElementById("formCaminhao").value = caminhaoSelecionadoAgenda;
    document.getElementById("formSemanaId").value = semanaId;
    document.getElementById("formSemanaLabel").value = semanaLabel;
    document.getElementById("formDiaLabel").value = diaLabel;
    document.getElementById("formHorario").value = horario;
    document.getElementById("modalAgendamentoTitulo").innerText = `${caminhaoSelecionadoAgenda} — ${diaLabel} [${horario}]`;

    const aviso = document.getElementById("modalDisputaAviso");
    if (temOcupacao) aviso.classList.remove("hidden"); else aviso.classList.add("hidden");
    abrirModal("modalAgendamento");
}

async function salvarNovaSolicitacao(e) {
    e.preventDefault();
    if (enviandoSolicitacao) return; // Bloqueia duplo clique imediatamente
    enviandoSolicitacao = true;

    const btnSubmit = e.target.querySelector("button[type='submit']");
    btnSubmit.disabled = true;
    btnSubmit.style.opacity = "0.65";
    btnSubmit.style.cursor = "not-allowed";
    btnSubmit.innerText = "⏳ Aguarde, agendando horário...";

    try {
        const dados = {
            caminhao: document.getElementById("formCaminhao").value,
            semanaId: document.getElementById("formSemanaId").value,
            semanaLabel: document.getElementById("formSemanaLabel").value,
            diaLabel: document.getElementById("formDiaLabel").value,
            horario: document.getElementById("formHorario").value,
            encarregado: document.getElementById("inpEncarregado").value.trim(),
            prioridade: document.getElementById("inpPrioridade").value,
            pesoCarga: document.getElementById("inpPesoCarga").value.trim(),
            tipoCarga: document.getElementById("inpTipoCarga").value,
            observacao: document.getElementById("inpObservacao").value.trim()
        };

        const salvo = await StorageService.criarSolicitacao(dados);
        btnSubmit.innerText = "✅ Concluído!";

        fecharModal("modalAgendamento");
        alert(salvo.status === "APROVADO" ? "✅ Horário agendado com sucesso!" : "⚔️ Solicitação enviada para DISPUTA!");

        const bodyEl = document.getElementById(`body_${dados.semanaId}`);
        bodyEl.classList.add("hidden");
        toggleSemana(dados.semanaId);
    } catch (erro) {
        alert("❌ Erro ao agendar. Tente novamente.");
        enviandoSolicitacao = false;
        btnSubmit.disabled = false;
        btnSubmit.style.opacity = "1";
        btnSubmit.style.cursor = "pointer";
        btnSubmit.innerText = "Confirmar Solicitação";
    }
}
