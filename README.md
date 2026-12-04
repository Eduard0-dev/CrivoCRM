<div align="center">

<img src="img/thumb.jpg" alt="CrivoCRM: clientes, vendas e comissões em um só lugar" width="92%">

# 🎯 CrivoCRM

### *Clientes, vendas e comissões em um só lugar.*

O CRM de quem vive de aquisição: cadastra o lead, arrasta pelo funil até a venda e acompanha a comissão do mês. 💸

### 🌐 [Abrir o CRM no ar →](https://eduard0-dev.github.io/CrivoCRM/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Arrasta e solta](https://img.shields.io/badge/🖱️_Arrasta_e_solta-1240e0?style=for-the-badge)
![Zero frameworks](https://img.shields.io/badge/frameworks-zero-0b0d12?style=for-the-badge)

<sub>📌 Todas as imagens usam dados fictícios.</sub>

</div>

---

## ✨ O que ele faz

| | |
|---|---|
| 🏠 **Resumo da operação** | Vendas e comissão do mês, negócios em andamento, leads e tarefas atrasadas |
| 👥 **Clientes** | Cadastro com busca, filtro por status (Lead, Em contato, Cliente, Inativo) e ficha completa |
| 🧲 **Funil de aquisição** | Do novo lead até ativado/matriculado, arrastando os cartões entre as etapas |
| 💰 **Comissão** | Cada venda guarda o valor do plano e a sua comissão, somados por produto |
| ✅ **Tarefas** | Retornos, visitas e pós-venda com vencimento e alerta de atraso |
| 📦 **Produtos editáveis** | Vem com Claro, TIM, ENS e Estácio, e você troca pelos seus |
| 📄 **Importa e exporta** | Importe clientes por CSV e copie a lista direto para a planilha |
| 🌗 **Claro ou escuro** | Segue o tema do seu sistema |

---

## 🪄 A jornada de uma venda

```mermaid
flowchart LR
    A[🆕 Novo lead] --> B[📞 Em contato]
    B --> C[🤩 Interessado]
    C --> D[📄 Documentação]
    D --> E[📨 Pedido enviado]
    E --> F[🎉 Ativado / Matriculado]
    F --> G[💰 Comissão no resumo do mês]
```

---

## 📸 Por dentro do CRM

<div align="center">

**🏠 Resumo da operação**

<img src="docs/inicio.jpg" alt="Tela inicial com indicadores do mês, vendas por produto e próximas tarefas" width="92%">

<br><br>

**🧲 Funil de aquisição, no modo escuro**

<img src="docs/funil-escuro.jpg" alt="Funil em colunas com cartões de negócios no tema escuro" width="92%">

<br><br>

<table>
  <tr>
    <td align="center"><b>👥 Clientes</b></td>
    <td align="center"><b>✅ Tarefas</b></td>
  </tr>
  <tr>
    <td><img src="docs/clientes.jpg" alt="Lista de clientes com busca e filtros por status"></td>
    <td><img src="docs/tarefas.jpg" alt="Lista de tarefas pendentes com vencimento"></td>
  </tr>
</table>

</div>

---

## 🗂️ Estrutura do projeto

```
CrivoCRM/
├── index.html   → estrutura da página
├── style.css    → todo o visual (claro e escuro)
├── script.js    → telas, funil, tarefas e salvamento
├── img/         → capa e imagem de compartilhamento
└── docs/        → capturas usadas neste README
```

---

## 🚀 Como rodar

Não precisa instalar nada! 🎉 Use direto pelo [link do site](https://eduard0-dev.github.io/CrivoCRM/) ou baixe o código:

```bash
git clone https://github.com/Eduard0-dev/CrivoCRM.git
```

Ou abra o `index.html` no navegador e comece a cadastrar. Os dados ficam salvos no próprio navegador (`localStorage`). ✅

---

<div align="center">

Feito com 💙 por **[Eduardo Lopes](https://github.com/Eduard0-dev)**

⭐ Curtiu? Deixa uma estrela no repositório!

</div>
