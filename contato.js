(function () {
    var NUMERO = '5517996356867';
    var EMAIL = 'ljjscorporation@gmail.com';
    var nome = document.getElementById('nome');
    var msg = document.getElementById('mensagem');
    var erro = document.getElementById('erro');

    function dados() {
        var n = nome.value.trim();
        var m = msg.value.trim();
        if (!n || !m) {
            erro.textContent = 'Por favor, preencha seu nome e a mensagem.';
            erro.hidden = false;
            (!n ? nome : msg).focus();
            return null;
        }
        erro.hidden = true;
        return { nome: n, texto: 'Olá, meu nome é ' + n + '. ' + m };
    }

    document.getElementById('btn-wa').addEventListener('click', function () {
        var d = dados();
        if (!d) return;
        window.open('https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(d.texto), '_blank', 'noopener');
    });

    document.getElementById('btn-mail').addEventListener('click', function () {
        var d = dados();
        if (!d) return;
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Mensagem de ' + d.nome) +
            '&body=' + encodeURIComponent(d.texto);
    });
})();
