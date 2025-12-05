# 🚀 INÍCIO RÁPIDO - Primeiros Passos

## ⚡ Instalação Express (5 minutos)

### Passo 1: Instalar MongoDB

#### Opção A: MongoDB Local (Windows)
1. Baixe: https://www.mongodb.com/try/download/community
2. Instale com configurações padrão
3. Abra PowerShell como Administrador:
```powershell
# Criar pasta de dados
New-Item -ItemType Directory -Path C:\data\db -Force

# Iniciar MongoDB
mongod
```

#### Opção B: MongoDB Atlas (Cloud - Recomendado)
1. Acesse: https://cloud.mongodb.com/
2. Crie conta gratuita
3. Crie cluster (M0 Sandbox - Grátis)
4. Configure Network Access: Add IP Address → Allow Access from Anywhere
5. Database Access: Add New Database User (guarde usuário/senha)
6. Copie Connection String
7. Edite `backend\.env`:
```
MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/uniformes?retryWrites=true&w=majority
```

---

### Passo 2: Instalar Dependências

Abra PowerShell na pasta do projeto:

```powershell
# Navegar até a pasta
cd "C:\Users\Eduardo\Desktop\Projeto\UNI"

# Executar script de instalação
.\install.ps1

# OU manualmente:
cd backend
npm install
cd ..
cd frontend
npm install
cd ..
```

**Aguarde**: A instalação pode levar 2-5 minutos.

---

### Passo 3: Iniciar Aplicação

```powershell
# Opção 1: Automático (Recomendado)
.\start-dev.ps1

# Opção 2: Manual (2 terminais)
# Terminal 1:
cd backend
npm run dev

# Terminal 2:
cd frontend
npm start
```

---

### Passo 4: Acessar Aplicação

1. **Backend**: http://localhost:5000
2. **Frontend**: http://localhost:3000 (abre automaticamente)

---

## ✅ Verificação

### 1. Backend funcionando?
Acesse: http://localhost:5000

Deve exibir:
```json
{"message":"API de Personalização de Uniformes"}
```

### 2. MongoDB conectado?
No terminal do backend, procure:
```
✅ Conectado ao MongoDB
🚀 Servidor rodando na porta 5000
```

### 3. Frontend funcionando?
Acesse: http://localhost:3000

Deve exibir a interface de personalização de uniformes.

---

## 🎮 Primeiro Uso - Tutorial

### 1️⃣ Personalizar Uniforme

1. **Escolha o modelo**:
   - Básica (camisa simples)
   - Listrada (com listras horizontais)
   - Gola Polo (estilo polo)

2. **Defina as cores**:
   - Cor Principal: Cor base da camisa
   - Cor Secundária: Gola, mangas
   - Cor de Destaque: Detalhes, listras

3. **Adicione texto**:
   - Nome: Até 15 caracteres (ex: SILVA)
   - Número: Até 2 dígitos (ex: 10)

4. **Upload de logo** (opcional):
   - Clique em "Escolher arquivo"
   - Selecione imagem (PNG, JPG, GIF)
   - Máximo 5MB

### 2️⃣ Fazer Pedido

1. **Preencha seus dados**:
   ```
   Nome Completo: João Silva
   E-mail: joao@email.com
   Telefone: (11) 98765-4321 (opcional)
   ```

2. **Escolha tamanho e quantidade**:
   ```
   Tamanho: M
   Quantidade: 2
   ```

3. **Confira o total**:
   ```
   Preço base: R$ 89,90
   Quantidade: 2
   Total: R$ 179,80
   ```

4. **Clique em "Fazer Pedido"**

5. **Confirmação**:
   - Mensagem de sucesso
   - Pedido salvo no banco de dados

### 3️⃣ Ver Pedidos

1. Clique na aba "📋 Meus Pedidos"
2. Veja todos os pedidos realizados
3. Clique em "Ver Detalhes" para mais informações
4. Use o dropdown para alterar status
5. Clique em 🗑️ para excluir

---

## 🎨 Exemplos Rápidos

### Exemplo 1: Time de Futebol
```
Modelo: Básica
Cor Principal: #0000FF (Azul)
Cor Secundária: #FFFFFF (Branco)
Cor de Destaque: #FFFF00 (Amarelo)
Nome: SANTOS
Número: 10
```

### Exemplo 2: Time de Vôlei
```
Modelo: Listrada
Cor Principal: #FFFFFF (Branco)
Cor Secundária: #FF0000 (Vermelho)
Cor de Destaque: #FF0000 (Vermelho)
Nome: SILVA
Número: 7
```

### Exemplo 3: Equipe Corporativa
```
Modelo: Gola Polo
Cor Principal: #000000 (Preto)
Cor Secundária: #FFFFFF (Branco)
Cor de Destaque: #FFA500 (Laranja)
Nome: EMPRESA
Número: (vazio)
Logo: Upload do logo da empresa
```

---

## 🛠️ Funcionalidades Especiais

### Baixar Imagem
1. Personalize seu uniforme
2. Clique em "💾 Baixar Imagem"
3. Imagem PNG salva automaticamente

### Manipular Objetos no Canvas
- **Mover**: Clique e arraste
- **Redimensionar**: Arraste os cantos
- **Deletar**: Selecione e pressione Delete

---

## 📊 Teste com Dados de Exemplo

### Pedido de Teste
```javascript
Nome: João Silva
Email: joao.silva@teste.com
Telefone: (11) 98765-4321
Modelo: Básica
Cor Principal: #FFFFFF
Cor Secundária: #000000
Cor Destaque: #FF0000
Nome no Uniforme: SILVA
Número: 10
Tamanho: M
Quantidade: 2
```

### Verificar no Banco
```powershell
# Abra novo terminal
mongo

# No mongo shell:
use uniformes
db.orders.find().pretty()
```

---

## 🔍 Solução de Problemas Iniciais

### ❌ Erro: "Cannot find module"
```powershell
# Reinstalar dependências
cd backend
Remove-Item -Recurse -Force node_modules
npm install

cd ..\frontend
Remove-Item -Recurse -Force node_modules
npm install
```

### ❌ Erro: "EADDRINUSE" (porta ocupada)
```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :5000

# Matar processo (substitua <PID>)
taskkill /PID <PID> /F

# OU alterar porta no backend\.env
PORT=5001
```

### ❌ MongoDB não conecta
```powershell
# Verificar se está rodando
mongo --eval "db.version()"

# Se não estiver, iniciar:
mongod

# OU configurar MongoDB Atlas no .env
```

### ❌ Canvas não aparece
```powershell
cd frontend
npm install fabric
# Reiniciar o servidor
```

---

## 📝 Próximos Passos

Depois de testar a aplicação básica:

1. **Ler documentação completa**:
   - `README.md` - Visão geral
   - `API.md` - Documentação da API
   - `COMANDOS.md` - Comandos úteis
   - `MELHORIAS.md` - Ideias de expansão

2. **Personalizar**:
   - Adicionar mais modelos de camisa
   - Criar novos esquemas de cores
   - Implementar novas funcionalidades

3. **Deploy** (quando pronto):
   - Frontend: Vercel, Netlify
   - Backend: Heroku, Railway
   - MongoDB: Atlas (já configurado)

---

## 🎯 Checklist de Primeiro Uso

- [ ] Node.js instalado
- [ ] MongoDB configurado (local ou Atlas)
- [ ] Dependências instaladas
- [ ] Backend rodando (porta 5000)
- [ ] Frontend rodando (porta 3000)
- [ ] Teste: Personalizar uniforme
- [ ] Teste: Fazer pedido
- [ ] Teste: Ver lista de pedidos
- [ ] Teste: Baixar imagem

---

## 💬 Dicas Importantes

1. **Sempre inicie o MongoDB primeiro** (se local)
2. **Use MongoDB Atlas** para não se preocupar com servidor local
3. **Mantenha os terminais abertos** enquanto usa a aplicação
4. **Consulte COMANDOS.md** para referência rápida
5. **Faça backup** dos dados importantes

---

## 🎓 Recursos de Aprendizado

- **React**: https://react.dev/learn
- **Fabric.js**: http://fabricjs.com/fabric-intro-part-1
- **MongoDB**: https://university.mongodb.com/
- **Express**: https://expressjs.com/en/starter/installing.html

---

## 🎉 Pronto para Começar!

Execute o comando:
```powershell
.\start-dev.ps1
```

E comece a personalizar uniformes! 🎽

---

**Divirta-se!** 🚀

Se tiver dúvidas, consulte os arquivos de documentação ou a seção de troubleshooting em `COMANDOS.md`.
