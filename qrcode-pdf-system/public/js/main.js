// Variáveis globais
let selectedFile = null;
let currentQRData = null;
let currentFileUrl = null;

// Elementos do DOM
const uploadForm = document.getElementById('uploadForm');
const uploadArea = document.getElementById('uploadArea');
const pdfInput = document.getElementById('pdfInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const uploadBtn = document.getElementById('uploadBtn');
const uploadProgress = document.getElementById('uploadProgress');
const progressBar = document.getElementById('progressBar');
const qrModal = document.getElementById('qrModal');
const customQrForm = document.getElementById('customQrForm');
const toast = document.getElementById('toast');

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    setupDragAndDrop();
    setupFileInput();
    setupUploadForm();
    setupCustomQrForm();
});

// Configurar Drag and Drop
function setupDragAndDrop() {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'application/pdf') {
            handleFileSelect(files[0]);
        } else {
            showToast('Por favor, selecione apenas arquivos PDF', 'error');
        }
    });

    uploadArea.addEventListener('click', () => {
        pdfInput.click();
    });
}

// Configurar input de arquivo
function setupFileInput() {
    pdfInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });
}

// Manipular seleção de arquivo
function handleFileSelect(file) {
    if (file.type !== 'application/pdf') {
        showToast('Por favor, selecione apenas arquivos PDF', 'error');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showToast('O arquivo deve ter no máximo 10MB', 'error');
        return;
    }

    selectedFile = file;
    fileName.textContent = file.name;
    fileInfo.style.display = 'flex';
    uploadBtn.style.display = 'block';
}

// Remover arquivo selecionado
function removeFile() {
    selectedFile = null;
    pdfInput.value = '';
    fileInfo.style.display = 'none';
    uploadBtn.style.display = 'none';
}

// Configurar formulário de upload
function setupUploadForm() {
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!selectedFile) {
            showToast('Por favor, selecione um arquivo PDF', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('pdf', selectedFile);

        uploadBtn.disabled = true;
        uploadProgress.style.display = 'block';
        progressBar.style.width = '0%';

        // Simular progresso
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += 10;
            if (progress <= 90) {
                progressBar.style.width = progress + '%';
            }
        }, 100);

        try {
            const response = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            clearInterval(progressInterval);
            progressBar.style.width = '100%';

            if (!response.ok) {
                throw new Error('Erro ao fazer upload');
            }

            const result = await response.json();

            if (result.success) {
                showToast('PDF enviado com sucesso!', 'success');
                displayQRCode(result.data);
                removeFile();
                setTimeout(() => {
                    location.reload();
                }, 2000);
            } else {
                throw new Error(result.error || 'Erro ao processar arquivo');
            }

        } catch (error) {
            showToast(error.message || 'Erro ao fazer upload', 'error');
            console.error('Erro:', error);
        } finally {
            uploadBtn.disabled = false;
            uploadProgress.style.display = 'none';
            clearInterval(progressInterval);
        }
    });
}

// Configurar formulário de QR Code customizado
function setupCustomQrForm() {
    customQrForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const url = document.getElementById('customUrl').value;
        const label = document.getElementById('customLabel').value;

        try {
            const response = await fetch('/api/generate-qr', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url, label })
            });

            if (!response.ok) {
                throw new Error('Erro ao gerar QR Code');
            }

            const result = await response.json();

            if (result.success) {
                showToast('QR Code gerado com sucesso!', 'success');
                displayCustomQRCode(result);
                customQrForm.reset();
            } else {
                throw new Error(result.error || 'Erro ao gerar QR Code');
            }

        } catch (error) {
            showToast(error.message || 'Erro ao gerar QR Code', 'error');
            console.error('Erro:', error);
        }
    });
}

// Exibir QR Code no modal
function displayQRCode(data) {
    currentQRData = data.qrCodeData;
    currentFileUrl = data.fileUrl;
    
    document.getElementById('qrCodeImage').src = data.qrCodeData;
    document.getElementById('modalFileName').textContent = data.originalName;
    document.getElementById('modalFileLink').href = data.fileUrl;
    document.getElementById('modalFileLink').textContent = data.fileUrl;
    
    qrModal.style.display = 'flex';
}

// Exibir QR Code customizado
function displayCustomQRCode(data) {
    currentQRData = data.qrCodeData;
    currentFileUrl = data.url;
    
    document.getElementById('qrCodeImage').src = data.qrCodeData;
    document.getElementById('modalFileName').textContent = data.label || 'QR Code Customizado';
    document.getElementById('modalFileLink').href = data.url;
    document.getElementById('modalFileLink').textContent = data.url;
    
    qrModal.style.display = 'flex';
}

// Fechar modal
function closeModal() {
    qrModal.style.display = 'none';
}

// Download do QR Code
function downloadQRCode() {
    if (!currentQRData) return;
    
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = currentQRData;
    link.click();
    
    showToast('QR Code baixado com sucesso!', 'success');
}

// Download de QR Code da lista
function downloadQR(qrData, fileName) {
    const link = document.createElement('a');
    link.download = `qrcode-${fileName}.png`;
    link.href = qrData;
    link.click();
    
    showToast('QR Code baixado com sucesso!', 'success');
}

// Copiar link
function copyLink() {
    if (!currentFileUrl) return;
    
    navigator.clipboard.writeText(currentFileUrl).then(() => {
        showToast('Link copiado para a área de transferência!', 'success');
    }).catch(() => {
        showToast('Erro ao copiar link', 'error');
    });
}

// Testar QR Code
function testQRCode() {
    if (!currentFileUrl) return;
    window.open(currentFileUrl, '_blank');
}

// Deletar PDF
async function deletePDF(id) {
    if (!confirm('Tem certeza que deseja excluir este PDF?')) {
        return;
    }

    try {
        const response = await fetch(`/api/pdf/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Erro ao deletar PDF');
        }

        const result = await response.json();

        if (result.success) {
            showToast('PDF excluído com sucesso!', 'success');
            // Remover card da interface
            const card = document.querySelector(`[data-id="${id}"]`);
            if (card) {
                card.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => {
                    card.remove();
                    // Verificar se não há mais PDFs
                    const pdfList = document.getElementById('pdfList');
                    if (pdfList && pdfList.children.length === 0) {
                        pdfList.innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-inbox empty-icon"></i>
                                <p>Nenhum PDF hospedado ainda</p>
                                <p class="empty-subtitle">Faça upload de um PDF para começar</p>
                            </div>
                        `;
                    }
                }, 300);
            }
        } else {
            throw new Error(result.error || 'Erro ao deletar PDF');
        }

    } catch (error) {
        showToast(error.message || 'Erro ao deletar PDF', 'error');
        console.error('Erro:', error);
    }
}

// Mostrar notificação toast
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Fechar modal ao clicar fora
window.addEventListener('click', (e) => {
    if (e.target === qrModal) {
        closeModal();
    }
});

// Adicionar animação de fadeOut
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(0.9);
        }
    }
`;
document.head.appendChild(style);

// Função para atualizar a lista de PDFs via AJAX (opcional)
async function refreshPDFList() {
    try {
        const response = await fetch('/api/pdfs');
        const pdfs = await response.json();
        
        // Aqui você pode implementar a atualização dinâmica da lista
        // sem precisar recarregar a página
        console.log('PDFs disponíveis:', pdfs);
        
    } catch (error) {
        console.error('Erro ao buscar PDFs:', error);
    }
}

// Atualizar lista a cada 30 segundos (opcional)
// setInterval(refreshPDFList, 30000);