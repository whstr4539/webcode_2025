# Web 学生信息管理系统

2025秋Web技术课程设计项目 - 一个基于前后端分离架构的学生信息管理系统。

## 项目介绍

本项目是一个功能完善的学生信息管理系统，采用现代化的前后端分离架构，包含学生管理、教师管理、课程管理、奖学金管理、竞赛管理、志愿活动管理、请假审批、论坛交流等功能模块。

## 技术栈

### 后端 (java-server)
- **框架**: Spring Boot 3.4.2
- **JDK版本**: Java 21
- **数据库**: MySQL
- **持久层**: Spring Data JPA
- **安全**: Spring Security + JWT
- **缓存**: Redis
- **邮件服务**: Spring Mail
- **其他**: Lombok、Apache POI(Excel导出)

### 前端 (web-vue3-ts-element-plus-css)
- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite 4
- **UI组件库**: Element Plus
- **状态管理**: Pinia + Pinia Plugin Persistedstate
- **路由**: Vue Router 4
- **HTTP客户端**: Axios
- **图表**: ECharts
- **样式**: SCSS + UnoCSS
- **依赖注入**: Inversify

## 项目结构

```
web2025_code/
├── java-server/                    # Spring Boot 后端项目
│   ├── src/main/java/             # Java 源代码
│   ├── src/main/resources/        # 配置文件、静态资源
│   ├── pom.xml                    # Maven 配置
│   └── ...
│
└── web-vue3-ts-element-plus-css/   # Vue3 前端项目
    ├── src/
    │   ├── components/            # 业务组件
    │   ├── domain/                # 领域层(服务接口、模型、Presenter)
    │   ├── infrastructure/        # 基础设施层(服务实现、基础组件)
    │   ├── router/                # 路由配置
    │   ├── stores/                # Pinia 状态管理
    │   └── styles/                # 样式文件
    ├── package.json               # npm 配置
    └── ...
```

## 功能模块

- **学生管理**: 学生信息CRUD、学生介绍、家庭信息管理
- **教师管理**: 教师信息CRUD、教师介绍
- **课程管理**: 课程信息、成绩管理
- **奖学金管理**: 奖学金申请与管理
- **竞赛管理**: 竞赛信息发布与报名
- **志愿活动**: 志愿活动发布与参与
- **请假审批**: 学生请假申请与审批流程
- **论坛交流**: 帖子发布、评论互动
- **系统管理**: 字典管理、菜单管理、密码修改

## 快速开始

### 后端启动

1. 进入后端目录
```bash
cd java-server
```

2. 配置数据库
   - 确保 MySQL 已安装并运行
   - 创建数据库（如 `web_db`）
   - 修改 `src/main/resources/application.yml` 中的数据库连接配置（`spring.datasource.url`、`username`、`password`）
   - JPA 会在启动时自动创建表结构（`ddl-auto: update`）

3. 使用 Maven 启动
```bash
./mvnw spring-boot:run
# 或 Windows
mvnw.cmd spring-boot:run
```

后端服务默认运行在 `http://localhost:22222`

### 前端启动

1. 进入前端目录
```bash
cd web-vue3-ts-element-plus-css
```

2. 安装依赖
```bash
npm install
```

3. 启动开发服务器
```bash
npm run dev
```

前端服务默认运行在 `http://localhost:5173`

### 构建部署

**前端构建**
```bash
cd web-vue3-ts-element-plus-css
npm run build
```

构建后的文件位于 `dist/` 目录，可配置到后端 `src/main/resources/public` 进行一体化部署。

**后端构建**
```bash
cd java-server
./mvnw clean package
```

生成的 jar 包位于 `target/` 目录。

## 开发规范

- 后端采用分层架构：Controller -> Service -> Repository
- 前端采用分层架构：Components -> Presenter -> Service
- 使用 TypeScript 进行类型检查
- 前端组件使用 Vue 3 Composition API

## 许可证

MIT License

## 参与贡献

1. Fork 本仓库
2. 新建 Feat_xxx 分支
3. 提交代码
4. 新建 Pull Request
