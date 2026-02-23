# 前端（UniApp H5 + ECharts）

## 运行

```bash
# 安装依赖（已安装可跳过）
npm install

# 开发模式（需先启动后端 Java 8080 端口）
npm run dev:h5
```

浏览器访问：http://localhost:5173

## 构建

```bash
npm run build:h5
```

产物在 `dist/build/h5`，可部署到任意静态服务器或 Nginx。

## 接口地址

- 开发：`.env.development` 中 `VITE_API_BASE=http://localhost:8080`
- 生产：构建前在 `.env.production` 中设置 `VITE_API_BASE=http://你的公网IP:8080`（或后端域名）
