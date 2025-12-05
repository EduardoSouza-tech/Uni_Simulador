# Aplicação de Personalização de Uniformes

Uma aplicação web completa para personalização de uniformes em tempo real.

> 📚 **Documentação Completa**: Veja [INDEX.md](INDEX.md) para navegar por toda a documentação do projeto.

## Funcionalidades

- ✅ Escolha entre diferentes modelos de camisas
- ✅ Personalização de cores
- ✅ Adição de texto (nome e número)
- ✅ Upload de imagens (logos)
- ✅ Visualização em tempo real em 2D (Fabric.js)
- ✅ Interface responsiva para dispositivos móveis
- ✅ Salvamento e pedidos de uniformes

## Tecnologias

### Front-end
- React
- Fabric.js (manipulação de canvas)
- Axios (requisições HTTP)
- CSS3 (responsividade)

### Back-end
- Node.js
- Express
- MongoDB (banco de dados)
- Multer (upload de arquivos)

## Instalação e Execução

### Pré-requisitos
- Node.js (v14 ou superior)
- MongoDB instalado e rodando

### Backend

```bash
cd backend
npm install
npm run dev
```

O servidor estará rodando em `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm start
```

A aplicação estará disponível em `http://localhost:3000`

## Estrutura do Projeto

```
UNI/
├── backend/
│   ├── models/          # Modelos do MongoDB
│   ├── routes/          # Rotas da API
│   ├── uploads/         # Arquivos enviados
│   ├── server.js        # Servidor principal
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # Componentes React
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## API Endpoints

- `GET /api/orders` - Lista todos os pedidos
- `POST /api/orders` - Cria um novo pedido
- `POST /api/upload` - Upload de imagem/logo

## 📚 Documentação Adicional

- **[INDEX.md](INDEX.md)** - Índice completo de toda documentação
- **[INICIO-RAPIDO.md](INICIO-RAPIDO.md)** - Tutorial de 5 minutos
- **[INSTALL.md](INSTALL.md)** - Guia de instalação detalhado
- **[API.md](API.md)** - Documentação completa da API
- **[ESTRUTURA.md](ESTRUTURA.md)** - Arquitetura do projeto
- **[COMANDOS.md](COMANDOS.md)** - Comandos úteis e troubleshooting
- **[EXEMPLOS.md](EXEMPLOS.md)** - Exemplos de código
- **[MELHORIAS.md](MELHORIAS.md)** - Melhorias futuras e roadmap
- **[GUIA-VISUAL.md](GUIA-VISUAL.md)** - Guia visual da interface

## Licença

ISC
