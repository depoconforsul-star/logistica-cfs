const StorageService = {
    async listarTodos() {
        if (!CONFIG.DRIVE_SCRIPT_URL || !CONFIG.DRIVE_SCRIPT_URL.startsWith("http")) return [];
        const res = await fetch(`${CONFIG.DRIVE_SCRIPT_URL}?_=${Date.now()}`);
        return await res.json();
    },

    async carregarConfigRemota() {
        try {
            if (!CONFIG.DRIVE_SCRIPT_URL || !CONFIG.DRIVE_SCRIPT_URL.startsWith("http")) return;
            const res = await fetch(`${CONFIG.DRIVE_SCRIPT_URL}?tipo=config&_=${Date.now()}`);
            const cfg = await res.json();
            if (cfg && Array.isArray(cfg.CAMINHOES) && cfg.CAMINHOES.length > 0) {
                CONFIG.CAMINHOES = cfg.CAMINHOES;
                CONFIG.SENHAS_MOTORISTAS = cfg.SENHAS_MOTORISTAS || CONFIG.SENHAS_MOTORISTAS;
                if (cfg.SENHA_ADM) CONFIG.SENHA_ADM = cfg.SENHA_ADM;
            }
        } catch (e) {
            console.warn("Usando configuração local padrão.", e);
        }
    },

    async salvarConfigRemota(novaConfig) {
        const res = await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "salvarConfig", config: novaConfig })
        });
        return await res.json();
    },

    async criarSolicitacao(novo) {
        const res = await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "criar", dados: novo })
        });
        return await res.json();
    },

    async aprovarDisputa(idVencedor) {
        await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "aprovarDisputa", idVencedor: idVencedor })
        });
    },

    async reprovarDisputa(idAlvo) {
        await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "reprovarDisputa", idAlvo: idAlvo })
        });
    },

    async resetarHorario(caminhao, semanaId, diaLabel, horario) {
        await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "resetarHorario", caminhao, semanaId, diaLabel, horario })
        });
    },

    async finalizarAtividadeMotorista(id, comentario, fotoBase64) {
        await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "concluirMotorista", id, comentario, fotoBase64 })
        });
    }
};
