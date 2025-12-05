# Guia de Instalação e Execução

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

1. **Node.js** (versão 14 ou superior)
   - Download: https://nodejs.org/

2. **MongoDB** (versão 4.4 ou superior)
   - Download: https://www.mongodb.com/try/download/community
   - Ou use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

## Passo a Passo

### 1. Instalar MongoDB (Local)

#### Windows:
1. Baixe e instale o MongoDB Community Server
2. Adicione o MongoDB ao PATH do sistema
3. Crie uma pasta para os dados: `C:\data\db`
4. Inicie o MongoDB:
   ```powershell
   mongod
   ```

#### Alternativa - MongoDB Atlas (Recomendado):
1. Crie uma conta gratuita em https://www.mongodb.com/cloud/atlas
2. Crie um cluster gratuito
3. Configure o acesso (whitelist IP e crie usuário)
4. Copie a string de conexão
5. Atualize o arquivo `backend\.env` com sua string de conexão

### 2. Configurar o Backend

```powershell
# Navegue até a pasta do backend
cd backend

# Instale as dependências
npm install

# Configure o arquivo .env (já está criado)
# Se usar MongoDB Atlas, edite a variável MONGODB_URI

# Inicie o servidor
npm run dev
```

O servidor estará rodando em: **http://localhost:5000**

### 3. Configurar o Frontend

Abra um novo terminal:

```powershell
# Navegue até a pasta do frontend
cd frontend

# Instale as dependências
npm install

# Inicie a aplicação React
npm start
```

A aplicação abrirá automaticamente em: **http://localhost:3000**

## Verificação

✅ Backend rodando: Acesse http://localhost:5000 e veja a mensagem da API

✅ Frontend rodando: Acesse http://localhost:3000 e veja a interface

✅ MongoDB conectado: Verifique no console do backend a mensagem "✅ Conectado ao MongoDB"

## Estrutura de Pastas Final

```
UNI/
├── backend/
│   ├── models/
│   │   └── Order.js
│   ├── routes/
│   │   └── orders.js
│   ├── uploads/          (criada automaticamente)
│   ├── node_modules/     (após npm install)
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── UniformCustomizer.js
│   │   │   └── UniformCustomizer.css
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── node_modules/     (após npm install)
│   ├── .gitignore
│   └── package.json
└── README.md
```

## Testando a Aplicação

1. **Personalize o Uniforme:**
   - Escolha um modelo (Básica, Listrada ou Gola Polo)
   - Altere as cores usando os seletores de cor
   - Adicione um nome e número
   - Faça upload de um logo (opcional)

2. **Visualização em Tempo Real:**
   - Todas as mudanças aparecem instantaneamente no canvas

3. **Fazer Pedido:**
   - Preencha seus dados (nome e email são obrigatórios)
   - Escolha o tamanho e quantidade
   - Clique em "Fazer Pedido"

4. **Verificar no Banco de Dados:**
   - Os pedidos ficam salvos no MongoDB
   - Você pode acessar via MongoDB Compass ou linha de comando

## Comandos Úteis

### Verificar MongoDB (local):
```powershell
# Conectar ao MongoDB
mongo

# Ver bancos de dados
show dbs

# Usar banco de dados uniformes
use uniformes

# Ver pedidos
db.orders.find().pretty()
```

### Limpar node_modules e reinstalar:
```powershell
# Backend
cd backend
Remove-Item -Recurse -Force node_modules
npm install

# Frontend
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
```

## Solução de Problemas

### Erro: MongoDB não conecta
- Verifique se o MongoDB está rodando
- Confirme a string de conexão no arquivo `.env`
- Se usar MongoDB Atlas, verifique whitelist de IP

### Erro: Porta 5000 ou 3000 já em uso
- Backend: Altere a porta no arquivo `.env`
- Frontend: Use a variável PORT=3001 antes de `npm start`

### Erro: CORS
- O CORS já está configurado no backend
- Verifique se o proxy está configurado no `frontend/package.json`

### Upload de imagem não funciona
- Verifique se a pasta `backend/uploads` existe
- Confirme as permissões de escrita

## Próximos Passos

- [ ] Adicionar autenticação de usuários
- [ ] Implementar painel administrativo
- [ ] Adicionar mais modelos de uniformes
- [ ] Integrar gateway de pagamento
- [ ] Adicionar notificações por email
- [ ] Deploy em produção (Heroku, Vercel, etc.)

## Suporte

Para problemas ou dúvidas, verifique:
- Documentação do React: https://react.dev/
- Documentação do Express: https://expressjs.com/
- Documentação do Fabric.js: http://fabricjs.com/
- Documentação do MongoDB: https://docs.mongodb.com/
