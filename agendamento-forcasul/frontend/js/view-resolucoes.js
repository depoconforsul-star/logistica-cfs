let cacheAgendamentosResolucao = [];

async function abrirTelaResolucoes() {
    navegarPara("screen-resolucoes");
    document.getElementById("filtroResCaminhao").value = "";
    document.getElementById("filtroResTexto").value = "";
    
    const cont = document.getElementById("containerListaResolucoes");
    cont.innerHTML = `<div class="card"><p style="color:#00aeef; font-weight:bold;">⏳ Carregando resoluções e fotos...</p></div>`;
    
    cacheAgendamentosResolucao = await StorageService.listarTodos();
    renderizarListaResolucoes();
}

function selecionarCaminhaoResolucao(caminhao) {
    document.getElementById("filtroResCaminhao").value = caminhao;
    renderizarListaResolucoes();
}

function extrairIdDrive(linkDrive) {
    if (!linkDrive) return "";
    const match = linkDrive.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) return match[1];
    const matchId = linkDrive.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return matchId && matchId[1] ? matchId[1] : "";
}

function renderizarListaResolucoes() {
    const cont = document.getElementById("containerListaResolucoes");
    const filtroCam = document.getElementById("filtroResCaminhao").value;
    const filtroTxt = document.getElementById("filtroResTexto").value.toLowerCase();

    const concluidos = cacheAgendamentosResolucao.filter(x => {
        if (!x.concluido) return false;
        if (filtroCam && x.caminhao !== filtroCam) return false;
        if (filtroTxt) {
            const textoBusca = `${x.encarregado} ${x.diaLabel} ${x.observacao || ""} ${x.comentarioMotorista || ""} ${x.origem || ""} ${x.destino || ""}`.toLowerCase();
            if (!textoBusca.includes(filtroTxt)) return false;
        }
        return true;
    });

    if (concluidos.length === 0) {
        cont.innerHTML = `
            <div class="card">
                <p style="color:#cbd5e1; font-size:14px;">
                    ℹ️ Nenhuma resolução com foto encontrada${filtroCam ? ` para o caminhão <b>${filtroCam}</b>` : ""}.
                </p>
            </div>`;
        return;
    }

    cont.innerHTML = concluidos.slice().reverse().map(item => {
        const fileId = extrairIdDrive(item.linkFotoDrive);
        const urlDireta = fileId ? ("https:\x2f\https://googleusercontent.com\x2fd\x2f" + fileId) : item.linkFotoDrive;
        const urlThumb = fileId ? ("https:\x2f\https://google.com\x2fthumbnail?id=" + fileId + "&sz=w1000") : "";

        return `
            <div class="card border-green" style="margin-bottom: 16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #1e4072; padding-bottom:8px; margin-bottom:10px;">
                    <strong style="color:#00aeef; font-size:15px;">🚛 ${item.caminhao} | 📅 ${item.diaLabel} [⏰ ${item.horario}]</strong>
                    <span style="background:#166534; color:#dcfce7; padding:3px 10px; border-radius:6px; font-size:12px; font-weight:bold;">✅ CONCLUÍDO</span>
                </div>

                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:16px; align-items:start;">
                    <div style="font-size:13.5px; line-height:1.6; color:#f8fafc;">
                        <p style="margin:0 0 6px 0;">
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
    }).join("");
}
