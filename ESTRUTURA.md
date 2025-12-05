# Estrutura Completa do Projeto

```
UNI/
│
├── 📁 backend/                          # Servidor Node.js + Express
│   ├── 📁 models/                       # Modelos do MongoDB
│   │   └── 📄 Order.js                  # Schema de pedidos
│   │
│   ├── 📁 routes/                       # Rotas da API REST
│   │   └── 📄 orders.js                 # CRUD de pedidos
│   │
│   ├── 📁 uploads/                      # Imagens enviadas (criado automaticamente)
│   │   └── 📄 .gitkeep
│   │
│   ├── 📁 node_modules/                 # Dependências (npm install)
│   │
│   ├── 📄 .env                          # Variáveis de ambiente
│   ├── 📄 .gitignore                    # Arquivos ignorados pelo Git
│   ├── 📄 package.json                  # Configuração e dependências
│   ├── 📄 package-lock.json             # Lock de versões
│   └── 📄 server.js                     # Servidor principal
│
├── 📁 frontend/                         # Aplicação React
│   ├── 📁 public/                       # Arquivos públicos
│   │   └── 📄 index.html                # HTML principal
│   │
│   ├── 📁 src/                          # Código-fonte React
│   │   ├── 📁 components/               # Componentes React
│   │   │   ├── 📄 UniformCustomizer.js  # Componente de personalização
│   │   │   ├── 📄 UniformCustomizer.css # Estilos do customizador
│   │   │   ├── 📄 OrderList.js          # Lista de pedidos
│   │   │   └── 📄 OrderList.css         # Estilos da lista
│   │   │
│   │   ├── 📄 App.js                    # Componente principal
│   │   ├── 📄 App.css                   # Estilos globais da aplicação
│   │   ├── 📄 index.js                  # Ponto de entrada React
│   │   └── 📄 index.css                 # Estilos globais base
│   │
│   ├── 📁 node_modules/                 # Dependências (npm install)
│   ├── 📁 build/                        # Build de produção (npm run build)
│   │
│   ├── 📄 .gitignore                    # Arquivos ignorados pelo Git
│   ├── 📄 package.json                  # Configuração e dependências
│   └── 📄 package-lock.json             # Lock de versões
│
├── 📁 .vscode/                          # Configurações do VS Code
│   ├── 📄 extensions.json               # Extensões recomendadas
│   └── 📄 settings.json                 # Configurações do editor
│
├── 📄 .gitignore                        # Git ignore global
├── 📄 .prettierrc.js                    # Configuração Prettier
├── 📄 .prettierignore                   # Arquivos ignorados pelo Prettier
│
├── 📄 README.md                         # Documentação principal
├── 📄 INSTALL.md                        # Guia de instalação
├── 📄 API.md                            # Documentação da API
├── 📄 COMANDOS.md                       # Comandos e troubleshooting
├── 📄 MELHORIAS.md                      # Melhorias futuras
├── 📄 EXEMPLOS.md                       # Exemplos de código
├── 📄 ESTRUTURA.md                      # Este arquivo
│
├── 🔧 install.bat                       # Script de instalação (Windows)
├── 🔧 install.ps1                       # Script de instalação (PowerShell)
├── 🔧 start-dev.bat                     # Script de inicialização (Windows)
└── 🔧 start-dev.ps1                     # Script de inicialização (PowerShell)
```

---

## 📋 Descrição dos Arquivos Principais

### Backend

#### `server.js`
Servidor principal Express com:
- Configuração de CORS
- Middleware body-parser
- Conexão com MongoDB
- Configuração Multer (upload)
- Rotas da API
- Servidor HTTP

#### `models/Order.js`
Schema Mongoose para pedidos:
- Dados do cliente
- Configuração do uniforme
- Cores e textos
- Preview e design
- Status e preço
- Timestamps

#### `routes/orders.js`
Rotas REST API:
- GET `/api/orders` - Listar
- GET `/api/orders/:id` - Buscar por ID
- POST `/api/orders` - Criar
- PUT `/api/orders/:id` - Atualizar
- DELETE `/api/orders/:id` - Deletar

#### `.env`
Variáveis de ambiente:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/uniformes
```

---

### Frontend

#### `src/index.js`
Ponto de entrada React:
- Importa React e ReactDOM
- Renderiza componente App
- Configuração StrictMode

#### `src/App.js`
Componente raiz:
- Navegação entre views
- Header com abas
- Footer
- Estados globais

#### `src/components/UniformCustomizer.js`
Componente principal (500+ linhas):
- Canvas Fabric.js
- Controles de personalização
- Formulário de pedido
- Upload de logo
- Integração com API

#### `src/components/OrderList.js`
Gerenciamento de pedidos:
- Lista de pedidos
- Filtros por status
- Modal de detalhes
- Atualização de status
- Exclusão de pedidos

---

## 🔧 Scripts de Automação

### `install.ps1` / `install.bat`
Instala dependências de backend e frontend automaticamente.

### `start-dev.ps1` / `start-dev.bat`
Inicia backend e frontend em terminais separados.

---

## 📦 Dependências

### Backend (package.json)
```json
{
  "dependencies": {
    "express": "^4.18.2",        // Framework web
    "mongoose": "^8.0.0",        // ODM MongoDB
    "cors": "^2.8.5",            // CORS middleware
    "dotenv": "^16.3.1",         // Variáveis ambiente
    "multer": "^1.4.5-lts.1",    // Upload arquivos
    "body-parser": "^1.20.2"     // Parser de body
  },
  "devDependencies": {
    "nodemon": "^3.0.1"          // Auto-reload
  }
}
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^18.2.0",          // Biblioteca React
    "react-dom": "^18.2.0",      // React DOM
    "react-scripts": "5.0.1",    // Scripts CRA
    "fabric": "^5.3.0",          // Canvas manipulation
    "axios": "^1.6.0"            // HTTP client
  }
}
```

---

## 🗄️ Estrutura do Banco de Dados

### Database: `uniformes`

#### Collection: `orders`
```javascript
{
  _id: ObjectId("..."),
  customerName: String,
  customerEmail: String,
  customerPhone: String,
  shirtModel: String,
  colors: {
    primary: String,
    secondary: String,
    accent: String
  },
  customText: {
    name: String,
    number: String
  },
  logoUrl: String,
  designData: String,         // JSON do canvas
  previewImage: String,       // Base64
  quantity: Number,
  size: String,
  status: String,
  totalPrice: Number,
  createdAt: Date
}
```

---

## 🌐 Fluxo de Dados

### 1. Personalização
```
Usuário altera cor
    ↓
UniformCustomizer.js (setState)
    ↓
useEffect detecta mudança
    ↓
createShirt() redesenha canvas
    ↓
canvas.renderAll() atualiza visual
```

### 2. Criação de Pedido
```
Usuário clica "Fazer Pedido"
    ↓
handleSaveOrder() valida dados
    ↓
canvas.toDataURL() gera preview
    ↓
canvas.toJSON() salva design
    ↓
axios.post('/api/orders') envia
    ↓
Backend valida e salva no MongoDB
    ↓
Resposta retorna ao frontend
    ↓
onOrderComplete() exibe sucesso
```

### 3. Upload de Imagem
```
Usuário seleciona arquivo
    ↓
handleLogoUpload() valida arquivo
    ↓
FormData com imagem
    ↓
axios.post('/api/upload')
    ↓
Multer processa upload
    ↓
Arquivo salvo em /uploads
    ↓
URL retorna ao frontend
    ↓
fabric.Image.fromURL() adiciona ao canvas
```

---

## 🎨 Estrutura de Componentes React

```
App
├── Header
│   ├── Title
│   └── Navigation
│       ├── Tab: Personalizar
│       └── Tab: Meus Pedidos
│
├── Main
│   ├── (View: Customizer)
│   │   └── UniformCustomizer
│   │       ├── Panel (controles)
│   │       │   ├── ModelSelector
│   │       │   ├── ColorPickers (3x)
│   │       │   ├── TextInputs (2x)
│   │       │   ├── LogoUploader
│   │       │   ├── CustomerForm
│   │       │   └── ActionButtons
│   │       │
│   │       └── Canvas (visualização)
│   │           └── Fabric.js Canvas
│   │
│   └── (View: Orders)
│       └── OrderList
│           ├── FilterSelect
│           ├── OrderGrid
│           │   └── OrderCard (múltiplos)
│           │       ├── Header
│           │       ├── Preview
│           │       ├── Info
│           │       └── Actions
│           │
│           └── Modal (detalhes)
│               └── OrderDetails
│
└── Footer
```

---

## 🔐 Segurança Implementada

✅ CORS configurado  
✅ Body size limit (50MB)  
✅ File type validation (upload)  
✅ File size validation (5MB max)  
✅ MongoDB injection prevention (Mongoose)  
✅ Path traversal prevention (Multer)  

---

## 📊 Tamanho Aproximado dos Arquivos

```
Backend:
  server.js          ~3 KB
  models/Order.js    ~2 KB
  routes/orders.js   ~3 KB
  node_modules/      ~50 MB

Frontend:
  components/*.js    ~50 KB total
  components/*.css   ~20 KB total
  App.js + App.css   ~10 KB
  node_modules/      ~200 MB
  build/             ~2 MB (após build)

Documentação:
  *.md files         ~100 KB total
```

---

## 🚀 Portas Utilizadas

- **3000** - Frontend React (desenvolvimento)
- **5000** - Backend Express API
- **27017** - MongoDB (local)

---

## 🔄 Estados do Pedido

```
pending → processing → completed
   ↓
cancelled
```

---

## 📱 Responsividade

### Breakpoints
- **Desktop**: > 1024px (grid 2 colunas)
- **Tablet**: 768px - 1024px (grid 1 coluna)
- **Mobile**: < 768px (layout vertical)

---

## 🎯 Principais Funcionalidades por Arquivo

| Arquivo | Funcionalidade Principal |
|---------|-------------------------|
| `UniformCustomizer.js` | Editor de uniformes com Fabric.js |
| `OrderList.js` | Gerenciamento de pedidos |
| `server.js` | API REST e servidor |
| `Order.js` | Schema do banco de dados |
| `orders.js` | Rotas CRUD da API |

---

## 📈 Métricas do Projeto

- **Linhas de código**: ~2000
- **Componentes React**: 2 principais
- **Rotas de API**: 7 endpoints
- **Arquivos de documentação**: 7
- **Tecnologias**: 5+ principais

---

Esta estrutura oferece uma base sólida para expandir o projeto! 🎉
