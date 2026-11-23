# MediAlert

Protótipo web estático com dados de demonstração. Esta exportação inclui a revisão
de usabilidade, com pesquisa, filtros, ajuda contextual e Desfazer/Refazer.

## Estrutura

| Ficheiro | O que editar |
| --- | --- |
| `index.html` | Entrada da ficha do utente (alertas e tabela renderizados em `js/ficha.js`) |
| `interacoes.html` | Estrutura da pesquisa, dos resultados e da confirmação |
| `duplicados.html` | Estrutura da página de duplicados |
| `css/base.css` | Layout, navegação, tipografia e componentes partilhados |
| `css/interacoes.css` | Estilos específicos da simulação |
| `js/medicamentos.js` | Catálogo, medicamentos da ficha, regras e fontes |
| `js/interface.js` | Ícones e pequenos componentes partilhados |
| `js/ficha.js`, `js/interacoes.js`, `js/duplicados.js` | Dados apresentados e comportamento de cada página |

A navegação, o cabeçalho e o rodapé são HTML em cada página. Ao alterar essa
estrutura, aplica a alteração aos três ficheiros. A simulação usa
`sessionStorage` para manter a seleção, o filtro e a última ação durante a
navegação no mesmo separador quando o navegador permite esse armazenamento.

## Testar localmente

Extrai **todos** os ficheiros e abre `index.html` no navegador. Mantém os HTML e
as pastas `css/` e `js/` juntos.

Também podes testar com um servidor HTTP local. Na pasta que contém
`index.html`, abre o PowerShell e executa:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Em Linux ou macOS, usa `python3 -m http.server 8000 --bind 127.0.0.1`.
Depois abre http://127.0.0.1:8000/. Usa Ctrl+C para parar o servidor.
Ao abrir diretamente pelo disco, a simulação continua a funcionar mesmo que o
navegador bloqueie o armazenamento entre páginas.

## Alojamento próprio

Copia os três HTML e as pastas `css/` e `js/` para a pasta pública do servidor,
mantendo a estrutura. Serve `index.html` como página inicial e os ficheiros
`.js` com um tipo MIME JavaScript (por exemplo, `text/javascript`).
Os caminhos relativos permitem alojar o site também numa subpasta.

Não é necessário instalar dependências, executar um build ou configurar uma
base de dados. Se quiseres limitar o acesso, configura a autenticação no
servidor. O catálogo de interações é demonstrativo e tem cobertura parcial.
