# 📱 Sistema QR Code para PDFs

Sistema completo para gerar QR Codes que direcionam usuários para arquivos PDF hospedados.

## 🚀 Funcionalidades

- ✅ **Upload de PDFs**: Faça upload de arquivos PDF (até 10MB)
- ✅ **Geração Automática de QR Codes**: QR Code criado instantaneamente após upload
- ✅ **Download de QR Codes**: Baixe os QR Codes como imagens PNG
- ✅ **Hospedagem de PDFs**: PDFs ficam acessíveis via URL única
- ✅ **Interface Moderna**: Design responsivo e intuitivo
- ✅ **Gerenciamento**: Visualize, acesse e delete PDFs hospedados
- ✅ **QR Code Customizado**: Gere QR Codes para URLs externas

## 📋 Pré-requisitos

- Node.js (v14 ou superior)
- NPM ou Yarn

## 🔧 Instalação

1. Clone ou baixe o projeto:
```bash
cd /workspace/qrcode-pdf-system
```

2. Instale as dependências:
```bash
npm install
```

## ▶️ Como Executar

1. Inicie o servidor:
```bash
npm start
```

2. Acesse no navegador:
```
http://localhost:3000
```

## 📖 Como Usar

### Upload de PDF e Geração de QR Code

1. **Acesse a aplicação** em `http://localhost:3000`
2. **Selecione um PDF**:
   - Clique no botão "Selecionar PDF" ou
   - Arraste e solte o arquivo na área indicada
3. **Clique em "Enviar e Gerar QR Code"**
4. **QR Code gerado!** Você pode:
   - Visualizar o QR Code
   - Baixar como imagem PNG
   - Copiar o link direto
   - Testar o PDF

### Gerar QR Code para URL Externa

1. Role até a seção "Gerar QR Code para URL Customizada"
2. Insira a URL do PDF ou qualquer link
3. Adicione um rótulo (opcional)
4. Clique em "Gerar QR Code"

### Gerenciar PDFs

- **Visualizar**: Clique em "Ver PDF" para abrir o arquivo
- **Baixar QR Code**: Clique em "QR Code" para baixar a imagem
- **Excluir**: Clique em "Excluir" para remover o PDF e seu QR Code

## 🏗️ Estrutura do Projeto

```
qrcode-pdf-system/
├── server.js           # Servidor Express principal
├── package.json        # Dependências do projeto
├── public/            
│   ├── css/           
│   │   └── style.css   # Estilos da aplicação
│   ├── js/            
│   │   └── main.js     # JavaScript do frontend
│   └── uploads/        # PDFs e QR Codes salvos
├── views/             
│   └── index.ejs       # Template principal
└── README.md           # Este arquivo
```

## 🛠️ Tecnologias Utilizadas

- **Backend**:
  - Node.js
  - Express.js
  - Multer (upload de arquivos)
  - QRCode (geração de QR Codes)
  - UUID (identificadores únicos)

- **Frontend**:
  - HTML5
  - CSS3 (design responsivo)
  - JavaScript (vanilla)
  - EJS (template engine)
  - Font Awesome (ícones)

## 📱 Como Funciona o QR Code

1. Quando um PDF é enviado, o sistema:
   - Salva o arquivo com um nome único
   - Gera uma URL pública para o PDF
   - Cria um QR Code contendo essa URL
   - Salva o QR Code como imagem PNG

2. Quando alguém escaneia o QR Code:
   - O dispositivo lê a URL codificada
   - Abre o navegador com o link
   - O PDF é exibido ou baixado

## 🔒 Segurança

- Validação de tipo de arquivo (apenas PDFs)
- Limite de tamanho (10MB)
- Nomes de arquivo únicos (UUID)
- Sanitização de entrada

## 📝 Notas Importantes

- Os PDFs ficam públicos após upload
- Mantenha o servidor rodando para manter os links ativos
- Os arquivos são salvos localmente em `public/uploads/`
- Para produção, considere usar um serviço de armazenamento em nuvem

## 🚀 Melhorias Futuras

- [ ] Autenticação de usuários
- [ ] URLs curtas personalizadas
- [ ] Estatísticas de acesso
- [ ] Integração com serviços de nuvem (AWS S3, Google Cloud)
- [ ] Proteção por senha para PDFs
- [ ] Expiração automática de links
- [ ] API REST completa
- [ ] Suporte para outros formatos de arquivo

## 📞 Suporte

Se encontrar algum problema ou tiver sugestões, sinta-se à vontade para abrir uma issue ou contribuir com o projeto!

## 📄 Licença

MIT

---

**Desenvolvido com ❤️ para facilitar o compartilhamento de PDFs via QR Code**