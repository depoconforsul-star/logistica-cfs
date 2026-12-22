let cacheAgendamentosResolucao = [];
let caminhaoSelecionadoRes = "";

async function abrirTelaResolucoes() {
    navegarPara("screen-resolucoes");
    caminhaoSelecionadoRes = "";

    const filterRow = document.querySelector("#screen-resolucoes .filter-row");
    if (filterRow) filterRow.style.display = "none";

    const cont = document.getElementById("containerListaResolucoes");
    cont.innerHTML = `<div class="card"><p style="color:#00aeef; font-weight:bold;">⏳ Carregando resoluções e fotos...</p></div>`;

    cacheAgendamentosResolucao = await StorageService.listarTodos();
    cont.innerHTML = `<div class="card"><p style="color:#cbd5e1; font-size:14px;">👆 Selecione um caminhão acima para ver as semanas e dias com atendimentos concluídos.</p></div>`;
}

function selecionarCaminhaoResolucao(caminhao) {
    caminhaoSelecionadoRes = caminhao;

    document.querySelectorAll("#gridCaminhoesResolucoes .btn-truck").forEach(btn => {
        if (btn.innerText.includes(caminhao)) {
            btn.style.background = "#0284c7";
            btn.style.color = "#ffffff";
        } else {
            btn.style.background = "";
            btn.style.color = "#0369a1";
        }
    });

    renderizarSemanasResolucao();
}

function renderizarSemanasResolucao() {
    const cont = document.getElementById("containerListaResolucoes");
    const semanas = CalendarService.gerarSemanasOperacionais();
    const concluidosCaminhao = cacheAgendamentosResolucao.filter(x => x.concluido && x.caminhao === caminhaoSelecionadoRes);

    if (concluidosCaminhao.length === 0) {
        cont.innerHTML = `
            <div class="card">
                <p style="color:#cbd5e1; font-size:14px;">ℹ️ Nenhuma resolução com foto registrada para <b>${caminhaoSelecionadoRes}</b> até o momento.</p>
            </div>`;
        return;
    }

    cont.innerHTML = `
        <div class="card border-blue">
            <h3>📅 Selecione a Semana e o Dia — ${caminhaoSelecionadoRes}</h3>
            <p class="tip-box">Clique na semana desejada e depois escolha o dia para ver as observações e fotos.</p>
            <div class="accordion-list">
                ${semanas.map(sem => {
                    const qtdSem = concluidosCaminhao.filter(x => x.semanaId === sem.id).length;
                    if (qtdSem === 0) return "";
                    return `
                        <div class="week-item">
                            <div class="week-header" onclick="toggleSemanaResolucao('${sem.id}')" style="cursor:pointer;">
                                <span>📅 ${sem.titulo}</span>
                                <span style="background:#0284c7; color:#fff; padding:2px 8px; border-radius:6px; font-size:12px;">📸 ${qtdSem} concluído(s) ▼</span>
                            </div>
                            <div id="res_sem_${sem.id}" class="week-body hidden" style="padding:12px;"></div>
                        </div>
                    `;
                }).join("")}
            </div>
        </div>
        <div id="containerCardsDiaResolucao"></div>
    `;
}
function toggleSemanaResolucao(semanaId) {
    const bodyEl = document.getElementById("res_sem_" + semanaId);
    if (!bodyEl.classList.contains("hidden")) {
        bodyEl.classList.add("hidden");
        return;
    }

    const semanas = CalendarService.gerarSemanasOperacionais();
    const semObj = semanas.find(s => s.id === semanaId);
    const concluidosSem = cacheAgendamentosResolucao.filter(x =>
        x.concluido && x.caminhao === caminhaoSelecionadoRes && x.semanaId === semanaId
    );

    bodyEl.classList.remove("hidden");
    bodyEl.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap:10px;">
            ${semObj.dias.map(dia => {
                const qtdDia = concluidosSem.filter(x => x.diaLabel === dia.labelCompleto).length;
                if (qtdDia === 0) {
                    return `
                        <div style="background:#081a36; border:1px solid #1e4072; padding:10px; border-radius:8px; opacity:0.5; color:#94a3b8; font-size:13px;">
                            <b>${dia.labelCompleto}</b><br>
                            <small>Sem registros</small>
                        </div>
                    `;
                }
                return `
                    <button type="button" onclick="abrirResolucoesDoDia('${semanaId}', '${dia.labelCompleto}')"
                            style="background:#06281e; border:1.5px solid #22c55e; padding:10px; border-radius:8px; color:#f8fafc; text-align:left; cursor:pointer; font-size:13px;">
                        <b style="color:#4ade80;">📆 ${dia.labelCompleto}</b><br>
                        <small style="color:#dcfce7;">📸 ${qtdDia} atendimento(s) — Clique para ver</small>
                    </button>
                `;
            }).join("")}
        </div>
    `;
}

function extrairIdDrive(linkDrive) {
    if (!linkDrive) return "";
    const match = linkDrive.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) return match[1];
    const matchId = linkDrive.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return matchId && matchId[1] ? matchId[1] : "";
}

function abrirResolucoesDoDia(semanaId, diaLabel) {
    const cont = document.getElementById("containerCardsDiaResolucao");
    const registros = cacheAgendamentosResolucao.filter(x =>
        x.concluido &&
        x.caminhao === caminhaoSelecionadoRes &&
        x.semanaId === semanaId &&
        x.diaLabel === diaLabel
    );

    const proto = "https:" + String.fromCharCode(47, 47);
    const domLh3 = ["lh3", "googleusercontent", "com"].join(".");
    const domDrive = ["drive", "google", "com"].join(".");

    cont.innerHTML = `
        <div class="card border-green" style="margin-top:16px;">
            <h3 style="margin-bottom:12px;">📋 Atendimentos Concluídos — ${caminhaoSelecionadoRes} | ${diaLabel}</h3>
            ${registros.map(item => {
                const fileId = extrairIdDrive(item.linkFotoDrive);
                const urlDireta = fileId ? (proto + domLh3 + "/d/" + fileId) : item.linkFotoDrive;
                const urlThumb = fileId ? (proto + domDrive + "/thumbnail?id=" + fileId + "&sz=w1000") : "";

                return `
                    <div class="item-box" style="margin-bottom: 14px; border:1px solid #1e4072; padding:14px; border-radius:10px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #1e4072; padding-bottom:8px; margin-bottom:10px;">
                            <strong style="color:#00aeef; font-size:15px;">⏰ Horário: ${item.horario}</strong>
                            <span style="background:#166534; color:#dcfce7; padding:3px 10px; border-radius:6px; font-size:12px; font-weight:bold;">✅ CONCLUÍDO</span>
                        </div>

                        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:16px; align-items:start;">
                            <div style="font-size:13.5px; line-height:1.6; color:#f8fafc;">
                                <p style="margin:0 0 8px 0;">
                                    <b>👤 Encarregado:</b> ${item.encarregado} &nbsp;|&nbsp; <b>⚡ Prio:</b> ${item.prioridade}<br>
                                    <b>⚖️ Peso:</b> ${item.pesoCarga} &nbsp;|&nbsp; <b>📦 Ocupação:</b> ${item.tipoCarga}<br>
                                    <b>📍 Trajeto:</b> ${item.origem || '-'} ➔ ${item.destino || '-'}
                                </p>

                                ${item.observacao ? `
                                    <div style="background:#081a36; border-left:3px solid #00aeef; padding:8px 10px; border-radius:4px; margin-bottom:8px;">
                                        <strong style="color:#7dd3fc; font-size:12.5px;">📝 Observação do Solicitante:</strong><br>
                                        <span>${item.observacao}</span>
                                    </div>
                                ` : ""}

                                <div style="background:#06281e; border-left:3px solid #22c55e; padding:8px 10px; border-radius:4px;">
                                    <strong style="color:#4ade80; font-size:12.5px;">💬 Observação / Resolução do Motorista:</strong><br>
                                    <span>${item.comentarioMotorista || "Sem comentário registrado."}</span>
                                </div>

                                ${item.caminhoPastaVirtual ? `
                                    <small style="display:block; color:#94a3b8; margin-top:8px;">📁 ${item.caminhoPastaVirtual}</small>
                                ` : ""}
                            </div>

                            <div style="text-align:center; background:#081a36; padding:10px; border-radius:8px; border:1px solid #1e4072;">
                                ${item.linkFotoDrive ? `
                                    <a href="${item.linkFotoDrive}" target="_blank" title="Clique para abrir em tamanho original">
                                        <img src="${urlDireta}" alt="Foto da resolução"
                                             style="width:100%; max-height:280px; object-fit:contain; background:#040d1d; border-radius:6px; border:1px solid #334155; display:block; margin-bottom:8px;"
                                             onerror="if(this.src !== '${urlThumb}' && '${urlThumb}'){ this.src='${urlThumb}'; } else { this.style.display='none'; }">
                                    </a>
                                    <a href="${item.linkFotoDrive}" target="_blank" class="btn-submit btn-sm" style="display:inline-block; text-decoration:none; background:#0284c7;">
                                        🔍 Abrir Foto Original no Drive
                                    </a>
                                ` : `<p style="color:#94a3b8; font-size:13px; padding:20px 0;">Sem foto anexada.</p>`}
                            </div>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;

    cont.scrollIntoView({ behavior: "smooth" });
}
