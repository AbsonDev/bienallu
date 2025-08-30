const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

async function generatePDF() {
    console.log('Gerando PDF de teste...');
    
    try {
        // Lançar o navegador
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        
        // Ler o conteúdo HTML
        const htmlContent = fs.readFileSync(path.join(__dirname, 'exemplo.html'), 'utf8');
        
        // Carregar o HTML
        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
        
        // Gerar PDF
        const pdfPath = path.join(__dirname, 'public', 'uploads', 'exemplo-teste.pdf');
        await page.pdf({
            path: pdfPath,
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20mm',
                right: '20mm',
                bottom: '20mm',
                left: '20mm'
            }
        });
        
        await browser.close();
        
        console.log('✅ PDF de teste gerado com sucesso!');
        console.log(`📁 Localização: ${pdfPath}`);
        
    } catch (error) {
        console.error('❌ Erro ao gerar PDF:', error);
    }
}

generatePDF();