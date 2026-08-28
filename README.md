# 🔥 Ômega Achados (@omegaachadostops) - Shopee Showcase

Vitrine oficial de achadinhos do perfil **[@omegaachadostops](https://instagram.com/omegaachadostops)**: *"Achados para todos os gostos!"*. Uma aplicação moderna, rápida e 100% responsiva para divulgação de links de afiliados e promoções da Shopee, pronta para ser hospedada gratuitamente no **GitHub Pages**.

---

## ✨ Funcionalidades

- **🎨 Design Moderno e Responsivo**: Efeitos visuais modernos, tema Claro/Escuro (Dark/Light mode) e adaptado para celular (mobile-first), ideal para links na bio do Instagram ou TikTok.
- **⚡ Busca & Filtros em Tempo Real**: Filtro instantâneo por categorias (Casa, Eletrônicos, Beleza, Organização, Utilidades) e ordenação por menor preço, desconto ou mais vendidos.
- **🛠️ Painel Administrativo Integrado**:
  - Adicione, edite ou remova produtos diretamente pelo navegador.
  - Acesso protegido por PIN (padrão: `1234`).
  - Cálculo automático de desconto.
  - Suporte a links de imagens ou upload local.
- **📦 100% Gratuito & Compatível com GitHub Pages**: Sem necessidade de pagar servidores ou banco de dados.

---

## 🚀 Como subir no GitHub e ativar o GitHub Pages

### Passo 1: Criar o Repositório no GitHub
1. Acesse [github.com](https://github.com) e faça login na sua conta.
2. Clique no botão **"New"** (Novo repositório).
3. Dê um nome ao repositório (ex: `achadinhos-shopee` ou `meus-achadinhos`).
4. Deixe o repositório como **Public** (Público).
5. Não precisa marcar para criar README (já temos o projeto pronto).
6. Clique em **"Create repository"**.

### Passo 2: Enviar os arquivos pelo Terminal (Git)
Abra o terminal na pasta do projeto e execute:

```bash
git init
git add .
git commit -m "Primeira versao da vitrine de achadinhos"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
git push -u origin main
```
*(Substitua `SEU_USUARIO` e `NOME_DO_REPOSITORIO` pelo link fornecido na página do seu GitHub)*

---

### Passo 3: Ativar o GitHub Pages (Site no Ar!)
1. No seu repositório no GitHub, clique na aba **Settings** (Configurações).
2. No menu lateral esquerdo, clique em **Pages**.
3. Na seção **"Build and deployment"** > **Source**, escolha **"Deploy from a branch"**.
4. Abaixo, em **Branch**, selecione a branch `main` e a pasta `/(root)`.
5. Clique em **Save**.
6. Aguarde cerca de 1 a 2 minutos e atualize a página. O link do seu site no ar será exibido no topo (ex: `https://seu-usuario.github.io/achadinhos-shopee/`).

---

## ⚙️ Como Gerenciar Produtos

1. Abra a sua página e role até o rodapé.
2. Clique no botão **"Painel de Gestão"** (ou ícone de engrenagem).
3. Digite o PIN: `1234`.
4. Uma barra superior será exibida:
   - **Novo Produto**: Preencha o nome, link de afiliado, preço e foto do produto.
   - **Editar / Excluir**: Ao passar o mouse sobre qualquer card, botões de editar e excluir aparecerão.
   - **Exportar GitHub**: Baixa o arquivo `products.json` atualizado com todas as alterações para você substituir na pasta `data/` e commitar no GitHub.

---

## 📁 Estrutura do Projeto

```
├── index.html              # Página principal e modais
├── css/
│   ├── style.css           # Design system e responsividade
│   └── admin.css           # Estilos do painel de administração
├── js/
│   ├── storage.js          # Persistência e exportação de dados
│   ├── app.js              # Lógica de renderização, busca e temas
│   └── admin.js            # Painel CRUD e controle de PIN
├── data/
│   └── products.json       # Catálogo oficial de produtos
└── README.md               # Este guia
```

---

Pronto para faturar com comissões de afiliados da Shopee! 🚀
