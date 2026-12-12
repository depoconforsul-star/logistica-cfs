const StorageService = {
    async listarTodos() {
        if (!CONFIG.DRIVE_SCRIPT_URL || !CONFIG.DRIVE_SCRIPT_URL.startsWith("http")) return [];
        const res = await fetch(`${CONFIG.DRIVE_SCRIPT_URL}?_=${Date.now()}`);
        return await res.json();
    },

    async criarSolicitacao(novo) {
        const res = await fetch(CONFIG.DRIVE_SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "criar", dados: novo })
        });
        const resp = await res.json();
        return resp.item;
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
