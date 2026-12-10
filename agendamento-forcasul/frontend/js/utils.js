function navegarPara(screenId) {
    document.querySelectorAll(".screen").forEach(el => el.classList.add("hidden"));
    document.getElementById(screenId).classList.remove("hidden");
    window.scrollTo(0, 0);
}
function abrirModal(modalId) { document.getElementById(modalId).classList.remove("hidden"); }
function fecharModal(modalId) { document.getElementById(modalId).classList.add("hidden"); }

function comprimirImagem(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const maxW = 1024;
                const scale = maxW / img.width;
                canvas.width = img.width > maxW ? maxW : img.width;
                canvas.height = img.width > maxW ? img.height * scale : img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.75));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}