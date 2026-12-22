# Ajustes gerais do site (pacote B)

**Por quê:** deixar o link pronto para mandar a clientes. (Leitura do Claude; o Marlon escolheu o pacote B em 2026-12-22.)
**Fora:** mudar o visual da página inicial, encurtar a página (pacote C, depois), o título "vender mais" e publicar sem o "sim" do Marlon.

## Caminhos considerados
- A: só os erros. Mais rápido, mas os rascunhos continuam no rodapé e o guia, desatualizado.
- **B: erros, rodapé e guia. Escolhido.**
- C: B e a página mais curta. Fica para depois: precisa aprovar cortes de texto.

## O que muda
1. **Link direto (#contato etc.):** a rolagem suave do CSS (`estilo.css`) é interrompida pelo ScrollTrigger durante a carga. Ela passa a valer só depois de a página carregar e chegar ao alvo. Conferir em computador e celular, com e sem movimento, em várias seções e vindo da Privacidade.
2. **Imagem de compartilhamento:** `gerar_imagens.py` refaz a `og-image.png` em obsidiana e âmbar, com "Upgrade Lab, seu laboratório de tecnologia." e "Sites · Atendimento 24h · Automação".
3. **Privacidade e Termos:** mesmas cores, letras, menu e rodapé da página inicial. As cores saem do bloco `<style>` só no que for comum, para um arquivo usado pelas três páginas. Data: 22 de dezembro de 2026.
   - Termos, "Para que serve": "Este site apresenta os serviços da Upgrade Lab: sites profissionais, atendimento 24h no WhatsApp e automação sob encomenda, para pequenas e médias empresas."
   - Termos, contratação: "Site e atendimento 24h são contratados por assinatura: adesão + mensalidade. O que a mensalidade inclui vai no orçamento. A automação é feita sob encomenda, com um orçamento para cada problema e sem mensalidade."
   - Termos, prazo: a regra dos 12 meses passa a dizer "Na assinatura".
4. **Dúvida sobre dados:** "Sim. Usamos os dados só para fazer o serviço combinado e seguimos a LGPD. Eles passam apenas pelas ferramentas necessárias para isso, como o WhatsApp, e nunca são vendidos. Os detalhes estão na Política de Privacidade."
5. **Formulário sem serviço marcado:** "O que preciso no site:" vira "O que preciso:".
6. **"Falar no WhatsApp" do menu:** abre o WhatsApp com a mensagem `padrao`, nas três páginas.
7. **Balões das conversas de exemplo:** letra clara (#E9EDEF), contraste mínimo de 4,5.
8. **Celular de 320 px:** apareceu em duas medições e não se repetiu na seguinte. Medir de novo; só mexer se reaparecer.
9. **Rodapé:** sai o link "Versões anteriores do site". As páginas continuam guardadas, fora do Google.
10. **LEIAME:** cores, letras e regras atuais no lugar de navy, azul e Manrope.

## Como conferir
Teste automático novo para os itens 1, 4, 5, 6, 7 e 9 (o 1 e o 7 no navegador); todos os testes existentes passando; capturas em computador e celular.
