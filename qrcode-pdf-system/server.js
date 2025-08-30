const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Criar diretório de uploads se não existir
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configuração do Multer para upload de PDFs
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueId = uuidv4();
        const extension = path.extname(file.originalname);
        cb(null, `${uniqueId}${extension}`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Apenas arquivos PDF são permitidos!'), false);
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // Limite de 10MB
    }
});

// Armazenar informações dos PDFs
const pdfDatabase = [];

// Rotas
app.get('/', (req, res) => {
    res.render('index', { pdfs: pdfDatabase });
});

// Upload de PDF e geração de QR Code
app.post('/upload', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
        }

        const filename = req.file.filename;
        const originalName = req.file.originalname;
        const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${filename}`;
        
        // Gerar QR Code
        const qrCodeData = await QRCode.toDataURL(fileUrl, {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });

        // Salvar QR Code como imagem
        const qrCodeFilename = `qr-${path.parse(filename).name}.png`;
        const qrCodePath = path.join(uploadsDir, qrCodeFilename);
        const qrCodeBuffer = Buffer.from(qrCodeData.split(',')[1], 'base64');
        fs.writeFileSync(qrCodePath, qrCodeBuffer);

        // Adicionar ao banco de dados
        const pdfInfo = {
            id: uuidv4(),
            originalName: originalName,
            filename: filename,
            fileUrl: fileUrl,
            qrCodeUrl: `/uploads/${qrCodeFilename}`,
            qrCodeData: qrCodeData,
            uploadDate: new Date().toLocaleString('pt-BR'),
            size: (req.file.size / 1024).toFixed(2) + ' KB'
        };

        pdfDatabase.push(pdfInfo);

        res.json({
            success: true,
            message: 'PDF enviado e QR Code gerado com sucesso!',
            data: pdfInfo
        });

    } catch (error) {
        console.error('Erro ao processar upload:', error);
        res.status(500).json({ 
            error: 'Erro ao processar o arquivo',
            details: error.message 
        });
    }
});

// Listar todos os PDFs
app.get('/api/pdfs', (req, res) => {
    res.json(pdfDatabase);
});

// Deletar PDF
app.delete('/api/pdf/:id', (req, res) => {
    const { id } = req.params;
    const index = pdfDatabase.findIndex(pdf => pdf.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'PDF não encontrado' });
    }

    const pdf = pdfDatabase[index];
    
    // Deletar arquivos
    try {
        const pdfPath = path.join(uploadsDir, pdf.filename);
        const qrPath = path.join(__dirname, 'public', pdf.qrCodeUrl);
        
        if (fs.existsSync(pdfPath)) {
            fs.unlinkSync(pdfPath);
        }
        if (fs.existsSync(qrPath)) {
            fs.unlinkSync(qrPath);
        }
        
        pdfDatabase.splice(index, 1);
        res.json({ success: true, message: 'PDF deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar arquivo' });
    }
});

// Gerar novo QR Code para URL customizada
app.post('/api/generate-qr', async (req, res) => {
    try {
        const { url, label } = req.body;
        
        if (!url) {
            return res.status(400).json({ error: 'URL é obrigatória' });
        }

        const qrCodeData = await QRCode.toDataURL(url, {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });

        res.json({
            success: true,
            qrCodeData: qrCodeData,
            url: url,
            label: label || 'QR Code Customizado'
        });

    } catch (error) {
        res.status(500).json({ error: 'Erro ao gerar QR Code' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📁 PDFs serão salvos em: ${uploadsDir}`);
    console.log(`\n✨ Funcionalidades disponíveis:`);
    console.log(`   - Upload de PDFs`);
    console.log(`   - Geração automática de QR Codes`);
    console.log(`   - Visualização e download de QR Codes`);
    console.log(`   - Acesso direto aos PDFs via link\n`);
});