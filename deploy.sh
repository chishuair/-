#!/bin/bash

# 批量图片打码工具部署脚本
# 服务器信息
SERVER_IP="43.138.100.210"
USER="root"
PASSWORD="Cs881128@"
REMOTE_DIR="/var/www/image-mosaic-tool"
PORT="8080"

echo "开始部署批量图片打码工具到服务器 $SERVER_IP..."

# 检查本地文件
echo "检查本地文件..."
if [ ! -f "index.html" ] || [ ! -f "script.js" ] || [ ! -f "styles.css" ]; then
    echo "错误: 缺少必要的文件 (index.html, script.js, styles.css)"
    exit 1
fi

# 使用sshpass进行自动化部署
echo "连接到服务器并创建目录..."
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $USER@$SERVER_IP << EOF
    # 创建项目目录
    mkdir -p $REMOTE_DIR
    
    # 安装Python3 (如果未安装)
    if ! command -v python3 &> /dev/null; then
        echo "安装Python3..."
        apt update
        apt install -y python3
    fi
    
    # 检查防火墙设置
    echo "配置防火墙..."
    if command -v ufw &> /dev/null; then
        ufw allow $PORT
    elif command -v firewall-cmd &> /dev/null; then
        firewall-cmd --permanent --add-port=$PORT/tcp
        firewall-cmd --reload
    fi
EOF

if [ $? -ne 0 ]; then
    echo "错误: 无法连接到服务器或执行远程命令"
    exit 1
fi

# 上传文件
echo "上传项目文件..."
sshpass -p "$PASSWORD" scp -o StrictHostKeyChecking=no index.html script.js styles.css README.md $USER@$SERVER_IP:$REMOTE_DIR/

if [ $? -ne 0 ]; then
    echo "错误: 文件上传失败"
    exit 1
fi

# 创建启动脚本
echo "创建启动脚本..."
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $USER@$SERVER_IP << EOF
    cat > $REMOTE_DIR/start.sh << 'SCRIPT_EOF'
#!/bin/bash
cd $REMOTE_DIR
echo "启动批量图片打码工具服务器..."
echo "访问地址: http://$SERVER_IP:$PORT"
python3 -m http.server $PORT
SCRIPT_EOF
    
    chmod +x $REMOTE_DIR/start.sh
EOF

# 创建systemd服务文件
echo "创建系统服务..."
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $USER@$SERVER_IP << EOF
    cat > /etc/systemd/system/image-mosaic-tool.service << 'SERVICE_EOF'
[Unit]
Description=Image Mosaic Tool Web Server
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$REMOTE_DIR
ExecStart=/usr/bin/python3 -m http.server $PORT
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
SERVICE_EOF
    
    # 重载systemd并启动服务
    systemctl daemon-reload
    systemctl enable image-mosaic-tool
    systemctl start image-mosaic-tool
EOF

if [ $? -eq 0 ]; then
    echo "✅ 部署成功!"
    echo "🌐 访问地址: http://$SERVER_IP:$PORT"
    echo "📋 服务管理命令:"
    echo "   启动服务: systemctl start image-mosaic-tool"
    echo "   停止服务: systemctl stop image-mosaic-tool"
    echo "   重启服务: systemctl restart image-mosaic-tool"
    echo "   查看状态: systemctl status image-mosaic-tool"
    echo "   查看日志: journalctl -u image-mosaic-tool -f"
else
    echo "❌ 部署失败，请检查错误信息"
    exit 1
fi