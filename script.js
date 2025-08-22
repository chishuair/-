class ImageMosaicTool {
    constructor() {
        this.selectedFiles = [];
        this.mosaicRegions = []; // 手动打码区域
        this.detectedRegions = []; // AI检测到的区域
        this.currentMode = 'manual'; // 'manual' 或 'ai'
        this.isAnnotating = false; // 是否正在标注
        this.currentAnnotation = null; // 当前正在绘制的标注
        this.settings = this.loadSettings(); // 加载设置
        this.initializeElements();
        this.bindEvents();
        this.applySettings(); // 应用初始设置
    }

    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.selectBtn = document.getElementById('selectBtn');
        this.previewSection = document.getElementById('previewSection');
        this.previewContainer = document.getElementById('previewContainer');
        this.progressSection = document.getElementById('progressSection');
        this.downloadSection = document.getElementById('downloadSection');
        this.processBtn = document.getElementById('processBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.mosaicStrength = document.getElementById('mosaicStrength');
        this.strengthValue = document.getElementById('strengthValue');
        
        // 模式切换相关元素
        this.manualMode = document.getElementById('manualMode');
        this.aiMode = document.getElementById('aiMode');
        this.manualSettings = document.getElementById('manualSettings');
        this.aiSettings = document.getElementById('aiSettings');
        
        // 手动模式元素（图片标注）
        this.startAnnotationBtn = document.getElementById('startAnnotationBtn');
        this.previewImage = null; // 用于标注的预览图片元素
        this.clearAnnotationsBtn = document.getElementById('clearAnnotationsBtn');
        
        // 图片放大模态框元素
        this.imageModal = document.getElementById('imageModal');
        this.modalImage = document.getElementById('modalImage');
        this.modalImageContainer = document.getElementById('modalImageContainer');
        this.modalStartAnnotationBtn = document.getElementById('modalStartAnnotationBtn');
        this.modalClearAnnotationsBtn = document.getElementById('modalClearAnnotationsBtn');
        this.closeImageModalBtn = document.getElementById('closeImageModalBtn');
        this.currentModalFile = null;
        this.addRegionBtn = document.getElementById('addRegionBtn');
        this.regionsList = document.getElementById('regionsList');
        this.regionsContainer = document.getElementById('regionsContainer');
        
        // AI模式元素
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.detectedRegions = document.getElementById('detectedRegions');
        this.detectedRegionsContainer = document.getElementById('detectedRegionsContainer');
        
        // 设置相关元素
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.closeSettingsBtn = document.getElementById('closeSettingsBtn');
        this.saveSettingsBtn = document.getElementById('saveSettingsBtn');
        this.resetSettingsBtn = document.getElementById('resetSettingsBtn');
        
        // 设置标签页
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // 设置项
        this.defaultMosaicStrength = document.getElementById('defaultMosaicStrength');
        this.defaultStrengthValue = document.getElementById('defaultStrengthValue');
        this.defaultOutputFormat = document.getElementById('defaultOutputFormat');
        this.autoSaveSettings = document.getElementById('autoSaveSettings');
        this.aiModelSelect = document.getElementById('aiModelSelect');
        this.apiKey = document.getElementById('apiKey');
        this.toggleApiKey = document.getElementById('toggleApiKey');
        this.customApiUrl = document.getElementById('customApiUrl');
        this.customApiSettings = document.getElementById('customApiSettings');
        this.testApiBtn = document.getElementById('testApiBtn');
        this.apiStatus = document.getElementById('apiStatus');
        this.recognitionLanguage = document.getElementById('recognitionLanguage');
    }

    bindEvents() {
        // 文件选择事件
        this.selectBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // 拖拽事件
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // 处理按钮事件
        this.processBtn.addEventListener('click', () => this.processImages());
        this.downloadBtn.addEventListener('click', () => this.downloadImages());
        this.resetBtn.addEventListener('click', () => this.reset());

        // 马赛克强度滑块事件
        this.mosaicStrength.addEventListener('input', (e) => {
            this.strengthValue.textContent = e.target.value;
        });
        
        // 模式切换事件
        if (this.manualMode) this.manualMode.addEventListener('change', () => this.switchMode('manual'));
        if (this.aiMode) this.aiMode.addEventListener('change', () => this.switchMode('ai'));
        
        // 图片标注事件
        if (this.startAnnotationBtn) this.startAnnotationBtn.addEventListener('click', () => this.toggleAnnotation());
        if (this.clearAnnotationsBtn) this.clearAnnotationsBtn.addEventListener('click', () => this.clearAnnotations());
        if (this.addRegionBtn) this.addRegionBtn.addEventListener('click', () => this.addMosaicRegion());
        
        // AI分析按钮事件
        if (this.analyzeBtn) this.analyzeBtn.addEventListener('click', () => this.analyzeImages());
        
        // 设置相关事件
        if (this.settingsBtn) this.settingsBtn.addEventListener('click', () => this.openSettings());
        if (this.closeSettingsBtn) this.closeSettingsBtn.addEventListener('click', () => this.closeSettings());
        if (this.saveSettingsBtn) this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        if (this.resetSettingsBtn) this.resetSettingsBtn.addEventListener('click', () => this.resetSettings());
        
        // 设置标签页切换
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });
        
        // 设置项事件
        if (this.defaultMosaicStrength) {
            this.defaultMosaicStrength.addEventListener('input', (e) => {
                if (this.defaultStrengthValue) {
                    this.defaultStrengthValue.textContent = e.target.value;
                }
            });
        }
        
        if (this.aiModelSelect) this.aiModelSelect.addEventListener('change', () => this.handleModelChange());
        if (this.toggleApiKey) this.toggleApiKey.addEventListener('click', () => this.toggleApiKeyVisibility());
        if (this.testApiBtn) this.testApiBtn.addEventListener('click', () => this.testApiConnection());
        
        // 模态框外部点击关闭
        if (this.settingsModal) {
            this.settingsModal.addEventListener('click', (e) => {
                if (e.target === this.settingsModal) {
                    this.closeSettings();
                }
            });
        }
        
        // 图片放大模态框事件
        if (this.closeImageModalBtn) {
            this.closeImageModalBtn.addEventListener('click', () => this.closeImageModal());
        }
        
        if (this.modalStartAnnotationBtn) {
            this.modalStartAnnotationBtn.addEventListener('click', () => this.toggleModalAnnotation());
        }
        
        if (this.modalClearAnnotationsBtn) {
            this.modalClearAnnotationsBtn.addEventListener('click', () => this.clearModalAnnotations());
        }
        
        if (this.imageModal) {
            this.imageModal.addEventListener('click', (e) => {
                if (e.target === this.imageModal) {
                    this.closeImageModal();
                }
            });
        }
        
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.imageModal && this.imageModal.style.display === 'block') {
                    this.closeImageModal();
                } else if (this.settingsModal && this.settingsModal.style.display === 'block') {
                    this.closeSettings();
                }
                if (this.isAnnotating) {
                    this.stopAnnotation();
                }
            }
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
        this.processFileList(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFileList(files);
    }

    processFileList(files) {
        if (files.length === 0) return;
        
        this.selectedFiles = files;
        this.showPreview();
    }

    showPreview() {
        this.previewContainer.innerHTML = '';
        
        this.selectedFiles.forEach((file, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.className = 'preview-thumbnail';
            img.src = URL.createObjectURL(file);
            img.style.cursor = 'pointer';
            img.title = '点击放大并标注';
            
            // 添加点击事件打开放大模态框
            img.addEventListener('click', () => {
                this.openImageModal(file, img.src);
            });
            
            // 设置第一张图片为标注用的预览图片
            if (index === 0) {
                this.previewImage = img;
            }
            
            const info = document.createElement('div');
            info.className = 'preview-info';
            info.innerHTML = `
                <h4>${file.name}</h4>
                <p>大小: ${this.formatFileSize(file.size)}</p>
            `;
            
            previewItem.appendChild(img);
            previewItem.appendChild(info);
            this.previewContainer.appendChild(previewItem);
        });
        
        this.previewSection.style.display = 'block';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // 模式切换
    switchMode(mode) {
        this.currentMode = mode;
        if (mode === 'manual') {
            this.manualSettings.style.display = 'block';
            this.aiSettings.style.display = 'none';
        } else {
            this.manualSettings.style.display = 'none';
            this.aiSettings.style.display = 'block';
        }
    }
    
    // 图片标注功能
    toggleAnnotation() {
        if (this.isAnnotating) {
            this.stopAnnotation();
        } else {
            this.startAnnotation();
        }
    }
    
    startAnnotation() {
        if (!this.previewImage || !this.previewImage.src) {
            this.showMessage('请先上传图片', 'error');
            return;
        }
        
        this.isAnnotating = true;
        this.startAnnotationBtn.textContent = '停止标注';
        this.startAnnotationBtn.classList.add('active');
        
        // 创建标注覆盖层
        this.createAnnotationOverlay();
        this.showMessage('开始标注模式，在图片上拖拽选择区域', 'info');
    }
    
    stopAnnotation() {
        this.isAnnotating = false;
        this.startAnnotationBtn.textContent = '开始标注';
        this.startAnnotationBtn.classList.remove('active');
        
        // 移除标注覆盖层的交互
        const overlay = this.previewContainer.querySelector('.annotation-overlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
        
        this.showMessage('标注模式已停止', 'info');
    }
    
    createAnnotationOverlay() {
        // 移除现有覆盖层
        this.clearAnnotationOverlay();
        
        const overlay = document.createElement('div');
        overlay.className = 'annotation-overlay active';
        
        let isDrawing = false;
        let startX, startY;
        let currentRect = null;
        
        overlay.addEventListener('mousedown', (e) => {
            if (!this.isAnnotating) return;
            
            isDrawing = true;
            const rect = overlay.getBoundingClientRect();
            startX = e.clientX - rect.left;
            startY = e.clientY - rect.top;
            
            // 创建新的标注矩形
            currentRect = document.createElement('div');
            currentRect.className = 'annotation-rect';
            currentRect.style.left = startX + 'px';
            currentRect.style.top = startY + 'px';
            currentRect.style.width = '0px';
            currentRect.style.height = '0px';
            overlay.appendChild(currentRect);
        });
        
        overlay.addEventListener('mousemove', (e) => {
            if (!isDrawing || !currentRect) return;
            
            const rect = overlay.getBoundingClientRect();
            const currentX = e.clientX - rect.left;
            const currentY = e.clientY - rect.top;
            
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);
            const left = Math.min(currentX, startX);
            const top = Math.min(currentY, startY);
            
            currentRect.style.left = left + 'px';
            currentRect.style.top = top + 'px';
            currentRect.style.width = width + 'px';
            currentRect.style.height = height + 'px';
        });
        
        overlay.addEventListener('mouseup', (e) => {
            if (!isDrawing || !currentRect) return;
            
            isDrawing = false;
            
            // 获取最终尺寸
            const rect = overlay.getBoundingClientRect();
            const currentX = e.clientX - rect.left;
            const currentY = e.clientY - rect.top;
            
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);
            
            // 如果区域太小，删除它
            if (width < 10 || height < 10) {
                currentRect.remove();
                return;
            }
            
            // 计算相对于图片的坐标
            const imageRect = this.previewImage.getBoundingClientRect();
            const overlayRect = overlay.getBoundingClientRect();
            
            const scaleX = this.previewImage.naturalWidth / this.previewImage.width;
            const scaleY = this.previewImage.naturalHeight / this.previewImage.height;
            
            const region = {
                id: Date.now(),
                x: Math.round((Math.min(currentX, startX)) * scaleX),
                y: Math.round((Math.min(currentY, startY)) * scaleY),
                width: Math.round(width * scaleX),
                height: Math.round(height * scaleY),
                enabled: true,
                type: 'manual'
            };
            
            this.mosaicRegions.push(region);
            this.updateRegionsList();
            
            // 添加删除功能
            currentRect.addEventListener('click', () => {
                if (confirm('删除这个标注区域？')) {
                    const index = this.mosaicRegions.findIndex(r => r.id === region.id);
                    if (index > -1) {
                        this.mosaicRegions.splice(index, 1);
                        this.updateRegionsList();
                        currentRect.remove();
                    }
                }
            });
            
            currentRect = null;
        });
        
        this.previewContainer.appendChild(overlay);
    }
    
    clearAnnotations() {
        if (confirm('确定要清除所有标注吗？')) {
            this.mosaicRegions = [];
            this.updateRegionsList();
            this.clearAnnotationOverlay();
            this.showMessage('已清除所有标注', 'success');
        }
    }
    
    clearAnnotationOverlay() {
        const overlay = this.previewContainer.querySelector('.annotation-overlay');
        if (overlay) {
            overlay.remove();
        }
    }
    
    // 添加手动打码区域
    addMosaicRegion() {
        const x = parseInt(document.getElementById('x').value) || 0;
        const y = parseInt(document.getElementById('y').value) || 0;
        const width = parseInt(document.getElementById('width').value) || 100;
        const height = parseInt(document.getElementById('height').value) || 100;
        
        if (width <= 0 || height <= 0) {
            alert('宽度和高度必须大于0');
            return;
        }
        
        const region = {
            id: Date.now(),
            x, y, width, height,
            enabled: true,
            type: 'manual'
        };
        
        this.mosaicRegions.push(region);
        this.updateRegionsList();
        
        // 清空输入框
        document.getElementById('x').value = '';
        document.getElementById('y').value = '';
        document.getElementById('width').value = '';
        document.getElementById('height').value = '';
    }
    
    // 更新区域列表显示
    updateRegionsList() {
        this.regionsList.innerHTML = '';
        
        this.mosaicRegions.forEach(region => {
            const item = document.createElement('div');
            item.className = 'region-item';
            item.innerHTML = `
                <div class="region-info">
                    区域 ${region.id}: (${region.x}, ${region.y}) ${region.width}×${region.height}
                </div>
                <div class="region-actions">
                    <button class="toggle-btn ${region.enabled ? '' : 'disabled'}" 
                            onclick="imageTool.toggleRegion(${region.id})">
                        ${region.enabled ? '启用' : '禁用'}
                    </button>
                    <button class="delete-btn" onclick="imageTool.deleteRegion(${region.id})">
                        删除
                    </button>
                </div>
            `;
            this.regionsList.appendChild(item);
        });
    }
    
    // 切换区域启用状态
    toggleRegion(id) {
        const region = this.mosaicRegions.find(r => r.id === id);
        if (region) {
            region.enabled = !region.enabled;
            this.updateRegionsList();
        }
    }
    
    // 删除区域
    deleteRegion(id) {
        this.mosaicRegions = this.mosaicRegions.filter(r => r.id !== id);
        this.updateRegionsList();
    }
    
    // AI分析图片
    async analyzeImages() {
        if (this.selectedFiles.length === 0) {
            alert('请先选择图片');
            return;
        }
        
        this.analyzeBtn.disabled = true;
        this.analyzeBtn.textContent = '分析中...';
        this.detectedRegions.innerHTML = '<div class="analysis-status">正在使用AI分析图片中的敏感信息...</div>';
        
        try {
            // 获取选中的检测类型
            const detectTypes = {
                names: document.getElementById('detectNames').checked,
                addresses: document.getElementById('detectAddresses').checked,
                phones: document.getElementById('detectPhones').checked,
                emails: document.getElementById('detectEmails').checked,
                idCards: document.getElementById('detectIdCards').checked
            };
            
            this.detectedRegions = [];
            
            // 对每个图片进行OCR分析
            for (let file of this.selectedFiles) {
                const regions = await this.performOCRAnalysis(file, detectTypes);
                this.detectedRegions.push(...regions);
            }
            
            this.updateDetectedRegionsList();
            
        } catch (error) {
            console.error('AI分析失败:', error);
            this.detectedRegions.innerHTML = '<div class="analysis-status">分析失败，请重试</div>';
        } finally {
            this.analyzeBtn.disabled = false;
            this.analyzeBtn.textContent = 'AI分析图片';
        }
    }
    
    // 执行OCR分析（模拟实现）
    async performOCRAnalysis(file, detectTypes) {
        // 这里使用模拟的OCR结果，实际项目中可以集成Tesseract.js或调用云端OCR API
        return new Promise((resolve) => {
            setTimeout(() => {
                const mockRegions = [];
                
                // 模拟检测结果
                if (detectTypes.names) {
                    mockRegions.push({
                        id: Date.now() + Math.random(),
                        x: 50, y: 100, width: 120, height: 30,
                        type: 'name',
                        text: '张三',
                        confidence: 0.95,
                        enabled: true,
                        fileName: file.name
                    });
                }
                
                if (detectTypes.addresses) {
                    mockRegions.push({
                        id: Date.now() + Math.random() + 1,
                        x: 200, y: 150, width: 300, height: 40,
                        type: 'address',
                        text: '北京市朝阳区某某街道123号',
                        confidence: 0.88,
                        enabled: true,
                        fileName: file.name
                    });
                }
                
                if (detectTypes.phones) {
                    mockRegions.push({
                        id: Date.now() + Math.random() + 2,
                        x: 100, y: 200, width: 150, height: 25,
                        type: 'phone',
                        text: '138****8888',
                        confidence: 0.92,
                        enabled: true,
                        fileName: file.name
                    });
                }
                
                if (detectTypes.emails) {
                    mockRegions.push({
                        id: Date.now() + Math.random() + 3,
                        x: 80, y: 250, width: 200, height: 25,
                        type: 'email',
                        text: 'example@email.com',
                        confidence: 0.90,
                        enabled: true,
                        fileName: file.name
                    });
                }
                
                if (detectTypes.idCards) {
                    mockRegions.push({
                        id: Date.now() + Math.random() + 4,
                        x: 150, y: 300, width: 180, height: 25,
                        type: 'idCard',
                        text: '110101199001011234',
                        confidence: 0.87,
                        enabled: true,
                        fileName: file.name
                    });
                }
                
                resolve(mockRegions);
            }, 2000); // 模拟分析时间
        });
    }
    
    // 更新检测到的区域列表
    updateDetectedRegionsList() {
        this.detectedRegions.innerHTML = '';
        
        if (this.detectedRegions.length === 0) {
            this.detectedRegions.innerHTML = '<div class="analysis-status">未检测到敏感信息</div>';
            return;
        }
        
        const typeNames = {
            name: '人名',
            address: '地址',
            phone: '电话',
            email: '邮箱',
            idCard: '身份证'
        };
        
        this.detectedRegions.forEach(region => {
            const item = document.createElement('div');
            item.className = 'detected-item';
            item.innerHTML = `
                <div class="region-info">
                    <div class="detected-type">${typeNames[region.type]}</div>
                    <div class="detected-text">${region.text}</div>
                    <div>位置: (${region.x}, ${region.y}) ${region.width}×${region.height}</div>
                    <div>文件: ${region.fileName}</div>
                </div>
                <div class="region-actions">
                    <button class="toggle-btn ${region.enabled ? '' : 'disabled'}" 
                            onclick="imageTool.toggleDetectedRegion(${region.id})">
                        ${region.enabled ? '启用' : '禁用'}
                    </button>
                </div>
            `;
            this.detectedRegions.appendChild(item);
        });
    }
    
    // 切换检测区域启用状态
    toggleDetectedRegion(id) {
        const region = this.detectedRegions.find(r => r.id === id);
        if (region) {
            region.enabled = !region.enabled;
            this.updateDetectedRegionsList();
        }
    }

    async processImages() {
        if (this.selectedFiles.length === 0) return;
        
        // 获取所有启用的打码区域
        const allRegions = [];
        
        if (this.currentMode === 'manual') {
            allRegions.push(...this.mosaicRegions.filter(r => r.enabled));
        } else {
            allRegions.push(...this.detectedRegions.filter(r => r.enabled));
        }
        
        if (allRegions.length === 0) {
            alert('请至少添加一个打码区域或进行AI分析');
            return;
        }
        
        this.processBtn.disabled = true;
        this.progressSection.style.display = 'block';
        this.processedImages = [];
        
        const strength = parseInt(this.mosaicStrength.value);
        const format = document.getElementById('outputFormat').value;
        
        for (let i = 0; i < this.selectedFiles.length; i++) {
            const file = this.selectedFiles[i];
            try {
                // 获取该文件对应的打码区域
                let fileRegions = allRegions;
                if (this.currentMode === 'ai') {
                    fileRegions = allRegions.filter(r => r.fileName === file.name);
                }
                
                const processedBlob = await this.applyMultipleRegionMosaic(file, fileRegions, strength, format);
                this.processedImages.push({
                    name: this.getProcessedFileName(file.name, format),
                    blob: processedBlob
                });
            } catch (error) {
                console.error(`处理图片 ${file.name} 时出错:`, error);
            }
            
            const progress = ((i + 1) / this.selectedFiles.length) * 100;
            this.updateProgress(progress, i + 1, this.selectedFiles.length);
        }
        
        this.processBtn.disabled = false;
        this.showDownloadSection();
    }

    async applyMultipleRegionMosaic(file, regions, strength, format) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                canvas.width = img.width;
                canvas.height = img.height;
                
                // 绘制原始图片
                ctx.drawImage(img, 0, 0);
                
                // 对每个区域应用马赛克效果
                regions.forEach(region => {
                    this.drawMosaic(ctx, region.x, region.y, region.width, region.height, strength);
                });
                
                // 转换为blob
                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('无法生成图片'));
                    }
                }, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.9);
            };
            
            img.onerror = () => reject(new Error('图片加载失败'));
            img.src = URL.createObjectURL(file);
        });
    }

    drawMosaic(ctx, x, y, width, height, strength) {
        // 确保马赛克区域在画布范围内
        const canvas = ctx.canvas;
        x = Math.max(0, Math.min(x, canvas.width - 1));
        y = Math.max(0, Math.min(y, canvas.height - 1));
        width = Math.min(width, canvas.width - x);
        height = Math.min(height, canvas.height - y);
        
        if (width <= 0 || height <= 0) return;
        
        // 获取原始图像数据
        const imageData = ctx.getImageData(x, y, width, height);
        const data = imageData.data;
        
        // 应用马赛克效果
        for (let row = 0; row < height; row += strength) {
            for (let col = 0; col < width; col += strength) {
                // 获取当前块的平均颜色
                const blockWidth = Math.min(strength, width - col);
                const blockHeight = Math.min(strength, height - row);
                
                let r = 0, g = 0, b = 0, a = 0;
                let pixelCount = 0;
                
                for (let dy = 0; dy < blockHeight; dy++) {
                    for (let dx = 0; dx < blockWidth; dx++) {
                        const pixelIndex = ((row + dy) * width + (col + dx)) * 4;
                        r += data[pixelIndex];
                        g += data[pixelIndex + 1];
                        b += data[pixelIndex + 2];
                        a += data[pixelIndex + 3];
                        pixelCount++;
                    }
                }
                
                // 计算平均颜色
                r = Math.round(r / pixelCount);
                g = Math.round(g / pixelCount);
                b = Math.round(b / pixelCount);
                a = Math.round(a / pixelCount);
                
                // 将平均颜色应用到整个块
                for (let dy = 0; dy < blockHeight; dy++) {
                    for (let dx = 0; dx < blockWidth; dx++) {
                        const pixelIndex = ((row + dy) * width + (col + dx)) * 4;
                        data[pixelIndex] = r;
                        data[pixelIndex + 1] = g;
                        data[pixelIndex + 2] = b;
                        data[pixelIndex + 3] = a;
                    }
                }
            }
        }
        
        // 将处理后的图像数据绘制回画布
        ctx.putImageData(imageData, x, y);
    }

    getProcessedFileName(originalName, format) {
        const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
        const extension = format === 'jpg' ? 'jpg' : 'png';
        return `${nameWithoutExt}_打码.${extension}`;
    }

    updateProgress(percentage, current, total) {
        this.progressFill.style.width = `${percentage}%`;
        this.progressText.textContent = `${current} / ${total}`;
    }

    showDownloadSection() {
        this.downloadSection.style.display = 'block';
    }

    async downloadImages() {
        if (this.processedImages.length === 0) return;
        
        if (this.processedImages.length === 1) {
            // 单个文件直接下载
            const image = this.processedImages[0];
            this.downloadFile(image.blob, image.name);
        } else {
            // 多个文件打包下载
            await this.downloadAsZip();
        }
    }

    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    async downloadAsZip() {
        // 简单的ZIP实现（实际项目中建议使用JSZip库）
        // 这里我们创建一个简单的下载方式
        for (let i = 0; i < this.processedImages.length; i++) {
            const image = this.processedImages[i];
            setTimeout(() => {
                this.downloadFile(image.blob, image.name);
            }, i * 500); // 延迟下载避免浏览器阻止
        }
    }

    reset() {
        this.selectedFiles = [];
        this.processedImages = [];
        this.mosaicRegions = [];
        this.detectedRegions = [];
        this.isAnnotating = false;
        this.currentAnnotation = null;
        this.previewImage = null;
        this.currentModalFile = null;
        this.fileInput.value = '';
        
        // 关闭图片放大模态框
        if (this.imageModal) {
            this.imageModal.style.display = 'none';
        }
        this.previewSection.style.display = 'none';
        this.progressSection.style.display = 'none';
        this.downloadSection.style.display = 'none';
        this.processBtn.disabled = false;
        this.progressFill.style.width = '0%';
        this.progressText.textContent = '0 / 0';
        this.regionsList.innerHTML = '';
        this.detectedRegions.innerHTML = '';
        
        // 清除标注覆盖层
        if (this.clearAnnotationOverlay) {
            this.clearAnnotationOverlay();
        }
        
        // 重置模式为手动
        this.manualMode.checked = true;
        this.switchMode('manual');
    }
    
    // 设置管理方法
    loadSettings() {
        const defaultSettings = {
            defaultMosaicStrength: 20,
            defaultOutputFormat: 'png',
            autoSaveSettings: true,
            aiModel: 'openai',
            apiKey: '',
            customApiUrl: '',
            recognitionLanguage: 'zh-cn'
        };
        
        try {
            const saved = localStorage.getItem('imageMosaicSettings');
            return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
        } catch (error) {
            console.warn('加载设置失败，使用默认设置:', error);
            return defaultSettings;
        }
    }
    
    saveSettings() {
        const settings = {
            defaultMosaicStrength: parseInt(this.defaultMosaicStrength.value),
            defaultOutputFormat: this.defaultOutputFormat.value,
            autoSaveSettings: this.autoSaveSettings.checked,
            aiModel: this.aiModelSelect.value,
            apiKey: this.apiKey.value,
            customApiUrl: this.customApiUrl.value,
            recognitionLanguage: this.recognitionLanguage.value
        };
        
        try {
            localStorage.setItem('imageMosaicSettings', JSON.stringify(settings));
            this.settings = settings;
            this.applySettings();
            this.showMessage('设置已保存', 'success');
            this.closeSettings();
        } catch (error) {
            console.error('保存设置失败:', error);
            this.showMessage('保存设置失败', 'error');
        }
    }
    
    applySettings() {
        // 应用默认马赛克强度
        this.mosaicStrength.value = this.settings.defaultMosaicStrength;
        this.strengthValue.textContent = this.settings.defaultMosaicStrength;
        
        // 应用默认输出格式
        const outputFormat = document.getElementById('outputFormat');
        if (outputFormat) {
            outputFormat.value = this.settings.defaultOutputFormat;
        }
    }
    
    resetSettings() {
        if (confirm('确定要重置所有设置吗？')) {
            localStorage.removeItem('imageMosaicSettings');
            this.settings = this.loadSettings();
            this.loadSettingsToUI();
            this.applySettings();
            this.showMessage('设置已重置', 'success');
        }
    }
    
    loadSettingsToUI() {
        this.defaultMosaicStrength.value = this.settings.defaultMosaicStrength;
        this.defaultStrengthValue.textContent = this.settings.defaultMosaicStrength;
        this.defaultOutputFormat.value = this.settings.defaultOutputFormat;
        this.autoSaveSettings.checked = this.settings.autoSaveSettings;
        this.aiModelSelect.value = this.settings.aiModel;
        this.apiKey.value = this.settings.apiKey;
        this.customApiUrl.value = this.settings.customApiUrl;
        this.recognitionLanguage.value = this.settings.recognitionLanguage;
        this.handleModelChange();
    }
    
    openSettings() {
        this.loadSettingsToUI();
        this.settingsModal.style.display = 'block';
    }
    
    closeSettings() {
        this.settingsModal.style.display = 'none';
    }
    
    switchTab(tabName) {
        // 切换标签页按钮状态
        this.tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        
        // 切换标签页内容
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === tabName + 'Tab');
        });
    }
    
    handleModelChange() {
        const isCustom = this.aiModelSelect.value === 'custom';
        this.customApiSettings.style.display = isCustom ? 'block' : 'none';
    }
    
    toggleApiKeyVisibility() {
        const isPassword = this.apiKey.type === 'password';
        this.apiKey.type = isPassword ? 'text' : 'password';
        this.toggleApiKey.textContent = isPassword ? '🙈' : '👁️';
    }
    
    async testApiConnection() {
        const apiKey = this.apiKey.value.trim();
        const model = this.aiModelSelect.value;
        
        if (!apiKey) {
            this.showApiStatus('请先输入API密钥', 'error');
            return;
        }
        
        this.testApiBtn.disabled = true;
        this.testApiBtn.textContent = '测试中...';
        this.showApiStatus('正在测试连接...', '');
        
        try {
            // 模拟API测试（实际使用时需要调用真实API）
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // 这里应该根据选择的模型调用相应的API进行测试
            const success = Math.random() > 0.3; // 模拟测试结果
            
            if (success) {
                this.showApiStatus('连接成功', 'success');
            } else {
                this.showApiStatus('连接失败，请检查API密钥', 'error');
            }
        } catch (error) {
            this.showApiStatus('测试失败: ' + error.message, 'error');
        } finally {
            this.testApiBtn.disabled = false;
            this.testApiBtn.textContent = '测试连接';
        }
    }
    
    showApiStatus(message, type) {
        this.apiStatus.textContent = message;
        this.apiStatus.className = 'api-status ' + type;
    }
    
    showMessage(message, type = 'info') {
        // 创建临时消息提示
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
        `;
        
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            messageEl.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => messageEl.remove(), 300);
        }, 3000);
    }
    
    // 图片放大模态框相关方法
    openImageModal(file, imageSrc) {
        this.currentModalFile = file;
        this.modalImage.src = imageSrc;
        this.imageModal.style.display = 'block';
        
        // 重置标注状态
        this.isAnnotating = false;
        this.modalStartAnnotationBtn.textContent = '开始标注';
        this.modalStartAnnotationBtn.classList.remove('active');
        
        // 清除之前的标注覆盖层
        this.clearModalAnnotationOverlay();
        
        this.showMessage('图片已放大，可以进行精确标注', 'info');
    }
    
    closeImageModal() {
        this.imageModal.style.display = 'none';
        this.currentModalFile = null;
        this.isAnnotating = false;
        this.clearModalAnnotationOverlay();
    }
    
    toggleModalAnnotation() {
        if (this.isAnnotating) {
            this.stopModalAnnotation();
        } else {
            this.startModalAnnotation();
        }
    }
    
    startModalAnnotation() {
        this.isAnnotating = true;
        this.modalStartAnnotationBtn.textContent = '停止标注';
        this.modalStartAnnotationBtn.classList.add('active');
        this.modalImage.classList.add('annotating');
        
        // 创建标注覆盖层
        this.createModalAnnotationOverlay();
        this.showMessage('开始标注模式，在图片上拖拽选择区域', 'info');
    }
    
    stopModalAnnotation() {
        this.isAnnotating = false;
        this.modalStartAnnotationBtn.textContent = '开始标注';
        this.modalStartAnnotationBtn.classList.remove('active');
        this.modalImage.classList.remove('annotating');
        this.showMessage('标注模式已停止', 'info');
    }
    
    createModalAnnotationOverlay() {
        // 清除现有覆盖层
        this.clearModalAnnotationOverlay();
        
        const overlay = document.createElement('div');
        overlay.className = 'annotation-overlay';
        overlay.style.position = 'absolute';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.pointerEvents = 'all';
        overlay.style.zIndex = '10';
        
        this.modalImageContainer.style.position = 'relative';
        this.modalImageContainer.appendChild(overlay);
        
        let isDrawing = false;
        let startX, startY;
        
        overlay.addEventListener('mousedown', (e) => {
            if (!this.isAnnotating) return;
            
            isDrawing = true;
            const rect = this.modalImage.getBoundingClientRect();
            const containerRect = this.modalImageContainer.getBoundingClientRect();
            
            startX = e.clientX - containerRect.left;
            startY = e.clientY - containerRect.top;
            
            this.currentAnnotation = {
                startX,
                startY,
                element: null
            };
        });
        
        overlay.addEventListener('mousemove', (e) => {
            if (!isDrawing || !this.isAnnotating) return;
            
            const rect = this.modalImage.getBoundingClientRect();
            const containerRect = this.modalImageContainer.getBoundingClientRect();
            
            const currentX = e.clientX - containerRect.left;
            const currentY = e.clientY - containerRect.top;
            
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);
            const left = Math.min(startX, currentX);
            const top = Math.min(startY, currentY);
            
            if (!this.currentAnnotation.element) {
                const annotationRect = document.createElement('div');
                annotationRect.className = 'annotation-rect';
                annotationRect.style.position = 'absolute';
                annotationRect.style.border = '2px solid #007bff';
                annotationRect.style.backgroundColor = 'rgba(0, 123, 255, 0.1)';
                annotationRect.style.pointerEvents = 'none';
                overlay.appendChild(annotationRect);
                this.currentAnnotation.element = annotationRect;
            }
            
            this.currentAnnotation.element.style.left = left + 'px';
            this.currentAnnotation.element.style.top = top + 'px';
            this.currentAnnotation.element.style.width = width + 'px';
            this.currentAnnotation.element.style.height = height + 'px';
        });
        
        overlay.addEventListener('mouseup', (e) => {
            if (!isDrawing || !this.isAnnotating) return;
            
            isDrawing = false;
            
            if (this.currentAnnotation && this.currentAnnotation.element) {
                const rect = this.currentAnnotation.element.getBoundingClientRect();
                const imageRect = this.modalImage.getBoundingClientRect();
                
                if (rect.width > 10 && rect.height > 10) {
                    // 计算相对于图片的坐标
                    const relativeX = (rect.left - imageRect.left) / imageRect.width;
                    const relativeY = (rect.top - imageRect.top) / imageRect.height;
                    const relativeWidth = rect.width / imageRect.width;
                    const relativeHeight = rect.height / imageRect.height;
                    
                    // 转换为实际像素坐标
                    const region = {
                        id: Date.now(),
                        x: Math.round(relativeX * this.modalImage.naturalWidth),
                        y: Math.round(relativeY * this.modalImage.naturalHeight),
                        width: Math.round(relativeWidth * this.modalImage.naturalWidth),
                        height: Math.round(relativeHeight * this.modalImage.naturalHeight),
                        enabled: true,
                        type: 'manual'
                    };
                    
                    this.mosaicRegions.push(region);
                    this.updateRegionsList();
                    
                    // 添加删除功能
                    this.currentAnnotation.element.style.cursor = 'pointer';
                    this.currentAnnotation.element.style.pointerEvents = 'all';
                    this.currentAnnotation.element.title = '点击删除此区域';
                    this.currentAnnotation.element.addEventListener('click', () => {
                        this.deleteRegion(region.id);
                        this.currentAnnotation.element.remove();
                    });
                    
                    this.showMessage(`已添加标注区域 (${region.x}, ${region.y}) ${region.width}×${region.height}`, 'success');
                } else {
                    this.currentAnnotation.element.remove();
                }
            }
            
            this.currentAnnotation = null;
        });
    }
    
    clearModalAnnotations() {
        this.mosaicRegions = [];
        this.updateRegionsList();
        this.clearModalAnnotationOverlay();
        this.showMessage('已清除所有标注', 'info');
    }
    
    clearModalAnnotationOverlay() {
        const overlay = this.modalImageContainer.querySelector('.annotation-overlay');
        if (overlay) {
            overlay.remove();
        }
    }
}

// 初始化应用
let imageTool;
document.addEventListener('DOMContentLoaded', () => {
    imageTool = new ImageMosaicTool();
});

// 防止页面默认的拖拽行为
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());