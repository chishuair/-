#!/bin/bash

# 批量图片打码工具部署验证脚本
SERVER_IP="43.138.100.210"
USER="root"
PASSWORD="Cs881128@"
PORT="8080"

echo "🔍 验证批量图片打码工具部署状态..."
echo "服务器: $SERVER_IP:$PORT"
echo "==========================================="

# 检查服务状态
echo "📋 检查服务状态:"
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $USER@$SERVER_IP << 'EOF'
echo "✅ 服务状态:"
systemctl status image-mosaic-tool --no-pager -l
echo ""
echo "✅ 端口监听:"
netstat -tlnp | grep 8080
echo ""
echo "✅ 进程信息:"
ps aux | grep python3 | grep 8080
echo ""
echo "✅ 文件检查:"
ls -la /var/www/image-mosaic-tool/
echo ""
echo "✅ 防火墙状态:"
firewall-cmd --list-ports 2>/dev/null || echo "防火墙未启用或使用其他工具"
EOF

echo ""
echo "🌐 网络连接测试:"
echo "内部访问测试:"
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $USER@$SERVER_IP 'curl -s -I localhost:8080 | head -5'

echo ""
echo "外部访问测试:"
if curl -s --connect-timeout 5 http://$SERVER_IP:$PORT >/dev/null 2>&1; then
    echo "✅ 外部访问正常"
    echo "🎉 部署成功！访问地址: http://$SERVER_IP:$PORT"
else
    echo "❌ 外部访问失败"
    echo "可能的原因:"
    echo "1. 云服务器安全组未开放8080端口"
    echo "2. 网络防火墙阻止访问"
    echo "3. 服务器提供商的网络策略限制"
    echo ""
    echo "解决方案:"
    echo "1. 登录云服务器控制台，在安全组中添加8080端口规则"
    echo "2. 检查服务器网络配置"
    echo "3. 联系服务器提供商确认网络策略"
fi

echo ""
echo "📝 服务管理命令:"
echo "启动: systemctl start image-mosaic-tool"
echo "停止: systemctl stop image-mosaic-tool"
echo "重启: systemctl restart image-mosaic-tool"
echo "状态: systemctl status image-mosaic-tool"
echo "日志: journalctl -u image-mosaic-tool -f"

echo ""
echo "🔧 如果需要更换端口，请执行:"
echo "sshpass -p '$PASSWORD' ssh $USER@$SERVER_IP 'systemctl stop image-mosaic-tool && cd /var/www/image-mosaic-tool && python3 -m http.server 8081'"
echo "然后在安全组中开放8081端口"