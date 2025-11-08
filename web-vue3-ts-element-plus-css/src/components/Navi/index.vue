<template>
    <el-container class="main-container">
        <el-container v-if="userInfo.username.length > 0">
            <el-header height="80" class="header-container">
                <div class="flex justify-between items-center h-full px-4">
                    <div>
                        <el-image style="height: 50px; margin-left: 10px;" src="/sdu.png" />
                    </div>
                    <div class="flex items-center gap-4">
                        <span class="username-text">欢迎您~{{ userInfo.username }}</span>
                        <el-dropdown class="role-dropdown">
                            <span class="el-dropdown-link">
                                角色切换
                                <el-icon class="el-icon--right">
                                    <arrow-down />
                                </el-icon>
                            </span>
                            <template #dropdown>
                                <el-dropdown-menu>
                                    <el-dropdown-item @click="changeUser('ROLE_ADMIN')">管理员</el-dropdown-item>
                                    <el-dropdown-item @click="changeUser('ROLE_STUDENT')">学生</el-dropdown-item>
                                    <el-dropdown-item @click="changeUser('ROLE_TEACHER')">教师</el-dropdown-item>
                                </el-dropdown-menu>
                            </template>
                        </el-dropdown>
                        <span class="database-text">数据库用户名：{{ systemConfig.dataBaseUserName }}</span>
                        <el-button type="danger" size="small" @click="logout">退出</el-button>
                    </div>
                </div>
            </el-header>
            <!-- 修改后的容器，包含侧边菜单 -->
            <div class="menu-banner">
                <el-scrollbar class="scrollbar">
                    <el-menu background-color="#AA0000" text-color="#ffffff" active-text-color="#409eff" router
                        :default-active="activeMenuIndex" :default-openeds="['0']" class="sidebar-menu" mode="horizontal">
                        <template v-for="(v, i) in systemConfig.menuList" :key="i">
                            <template v-if="v.sList && v.sList.length > 0">
                                <el-sub-menu :index="i.toString()" :class="{ 'is-active': isSubMenuActive(v) }">
                                    <template v-slot:title>
                                        <i class="el-icon-location"></i>
                                        <span>{{ v.title }}</span>
                                    </template>
                                    <el-menu-item-group v-for="(item, j) in v.sList" :key="j">
                                        <el-menu-item :index="'/' + item.path" @click="routerPath(item.path)">{{
                                            item.title
                                        }}</el-menu-item>
                                    </el-menu-item-group>
                                </el-sub-menu>
                            </template>
                            <template v-else>
                                <el-menu-item :index="'/' + v.path" @click="routerPath(v.path)">
                                    <i class="el-icon-menu"></i>
                                    <span>{{ v.title }}</span>
                                </el-menu-item>
                            </template>
                        </template>
                    </el-menu>
                </el-scrollbar>
            </div>
            <el-container class="body-container">
                <el-main class="main-content">
                    <router-view />
                </el-main>
            </el-container>
        </el-container>
        <el-main v-else>
            <router-view />
        </el-main>
    </el-container>
</template>

<script lang="ts" setup name="Navi">
import { container } from '~/inverfiy.config';
import { ID_APP_PRESENTER } from '~/types';
import { AppPresenter } from "~/infrastructure/presenters/app-presenter";
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter, useRoute } from 'vue-router';
import { useAppStore } from "~/stores/app";
const appPresenter = container.get<AppPresenter>(ID_APP_PRESENTER);

// 组件状态
const isCollapse = ref(false);
const timer = ref(null);
const activeMenuIndex = ref(''); // 当前激活的一级菜单索引

// 获取store和router
const appStore = useAppStore();
const router = useRouter();
const route = useRoute();

    // 使用storeToRefs从pinia store获取响应式状态
const { systemConfig, userInfo } = storeToRefs(appStore);
    
   
// 根据当前路由路径匹配对应的一级菜单索引
const getActiveMenuIndex = (currentPath: string) => {
    if (!systemConfig.value.menuList) return '';
    
    // 遍历一级菜单
    for (let i = 0; i < systemConfig.value.menuList.length; i++) {
        const menu = systemConfig.value.menuList[i];
        
        // 如果当前菜单有子菜单，检查子菜单路径是否匹配当前路由
        if (menu.sList && menu.sList.length > 0) {
            for (let j = 0; j < menu.sList.length; j++) {
                const subMenu = menu.sList[j];
                if (subMenu.path && currentPath === '/' + subMenu.path) {
                    return '/' + subMenu.path; // 返回子菜单的完整路径
                }
            }
        } else {
            // 如果是一级菜单项，直接检查路径匹配
            if (menu.path && currentPath === '/' + menu.path) {
                return '/' + menu.path; // 返回一级菜单的完整路径
            }
        }
    }
    
    return '';
};

// 判断子菜单是否应该处于激活状态
const isSubMenuActive = (menu: any) => {
    if (!menu.sList || menu.sList.length === 0) return false;
    
    const currentPath = route.path;
    for (let i = 0; i < menu.sList.length; i++) {
        const subMenu = menu.sList[i];
        if (subMenu.path && currentPath === '/' + subMenu.path) {
            return true;
        }
    }
    
    return false;
};

// 监听路由变化，更新激活菜单
watch(() => route.path, (newPath) => {
    activeMenuIndex.value = getActiveMenuIndex(newPath);
    console.log('当前路由:', newPath, '激活菜单索引:', activeMenuIndex.value);
}, { immediate: true });

// 生命周期钩子
onMounted(async () => {
    // 检查localStorage中是否有有效的登录状态
    const storedUserInfo = localStorage.getItem('app');
    if (storedUserInfo) {
        try {
            const parsed = JSON.parse(storedUserInfo);
            // 如果用户已登录且有有效token，保持当前状态
            if (parsed.userInfo && parsed.userInfo.loggedIn && parsed.userInfo.token) {
                console.log('用户已登录，保持状态');
                return;
            }
        } catch (error) {
            console.error('解析localStorage数据失败:', error);
        }
    }
    // 如果没有有效的登录状态，才跳转到登录页
    router.push({ path: "/Login" });
});

onUnmounted(() => {
    if (timer.value) {
        clearInterval(timer.value);
    }
});

// 方法
const logout = () => {
    appStore.logout();
    router.push({ path: "/Login" });
};



const routerPath = (path: string) => {
    console.log("routerPath", path);
    if (path == null || path == undefined || path == "") {
        return;
    }
    router.push({ path: "/" + path });
};

const changeUser = async (type: string) => {
    console.log("type", type);
    if (type == appStore.userInfo.role) {
        return;
    }
    let loginReq = {
        username: '',
        password: '',
        code: ''
    };
    if (type === 'ROLE_ADMIN') {
        loginReq.username = 'admin';
        loginReq.password = '123456';
    } else if (type === 'ROLE_STUDENT') {
        loginReq.username = '2022030001';
        loginReq.password = '123456';
    } else if (type === 'ROLE_TEACHER') {
        loginReq.username = '1223143';
        loginReq.password = '123456';
    }

    console.log("login", loginReq);
    await appPresenter.enterApp(loginReq);
};
</script>

<style scoped>
.main-container {
    height: 100vh;
    overflow: hidden;
}

/* Header 样式 */
.header-container {
    /* 注释掉原来的渐变背景色 */
    /* background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); */
    /* 添加白色背景 */
    background-color: #ffffff;
    border-bottom: 3px solid #e0e6ed;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    z-index: 1000;
}

.username-text {
    /* 注释掉原来的文字颜色 */
    /* color: #ffffff; */
    /* 添加新的文字颜色 */
    color: #333333;
    font-weight: 600;
    font-size: 14px;
}

.database-text {
    /* 注释掉原来的文字颜色 */
    /* color: #ffffff; */
    /* 添加新的文字颜色 */
    color: #666666;
    font-size: 12px;
    opacity: 0.9;
}

.role-dropdown {
    /* 注释掉原来的文字颜色 */
    /* color: #ffffff; */
    /* 添加新的文字颜色 */
    color: #333333;
}

.role-dropdown .el-dropdown-link {
    /* 注释掉原来的文字颜色 */
    /* color: #ffffff; */
    /* 添加新的文字颜色 */
    color: #333333;
    cursor: pointer;
    font-size: 14px;
    transition: color 0.3s ease;
}

.role-dropdown .el-dropdown-link:hover {
    /* 注释掉原来的悬停颜色 */
    /* color: #f0f0f0; */
    /* 添加新的悬停颜色 */
    color: #409eff;
}

/* 新增的包含菜单的容器样式 */
.menu-banner {
    height: 70px; /* 增加高度以适应更大的菜单项 */
    background-color: #AA0000;
    border-bottom: 3px solid #e0e6ed;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    position: relative;
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 20px; /* 缩小全屏状态下的两边距 */
}

/* 水平菜单样式 */
.sidebar-menu {
    border: none;
    height: 100%;
    width: 100%;
    max-width: 100%; /* 确保菜单充分利用可用空间 */
    display: flex;
    justify-content: flex-start; /* 改为左对齐，充分利用空间 */
    flex-wrap: nowrap;
    overflow-x: auto;
    white-space: nowrap;
    gap: 0; /* 移除菜单项之间的间隙 */
}

.sidebar-menu :deep(.el-sub-menu__title),
.sidebar-menu :deep(.el-menu-item) {
    padding: 0 35px !important;
    height: 70px;
    line-height: 70px;
    border-bottom: none;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 150px;
    max-width: 200px;
    font-size: 16px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin: 0;
}

.sidebar-menu :deep(.el-menu-item) {
    transition: all 0.3s ease;
}

.sidebar-menu :deep(.el-menu-item:hover) {
    background-color: #409eff !important;
    color: #ffffff !important;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
    background-color: #409eff !important;
    color: #ffffff !important;
}

/* 子菜单激活状态样式 */
.sidebar-menu :deep(.el-sub-menu.is-active .el-sub-menu__title) {
    background-color: #409eff !important;
    color: #ffffff !important;
    border-bottom: 3px solid #67c23a;
}

/* 子菜单样式 */
.sidebar-menu :deep(.el-sub-menu .el-sub-menu__title) {
    position: relative;
}

.sidebar-menu :deep(.el-sub-menu .el-menu) {
    background-color: #2c3039 !important;
    border: 10px solid #409eff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 1000;
    margin-top: 0;
}

.sidebar-menu :deep(.el-sub-menu .el-menu-item) {
    height: 50px;
    line-height: 50px;
    min-width: 180px; /* 扩展子菜单项宽度 */
    font-size: 14px;
    padding: 0 25px !important; /* 增加子菜单项内边距 */
}

.sidebar-menu :deep(.el-sub-menu .el-menu-item:hover) {
    background-color: #409eff !important;
    color: #ffffff !important;
}

/* 滚动条样式 */
.scrollbar {
    width: 100%;
    height: 100%;
}

.scrollbar :deep(.el-scrollbar__wrap) {
    overflow-x: auto;
    overflow-y: hidden;
}

.scrollbar :deep(.el-scrollbar__bar.is-horizontal) {
    height: 6px;
}

.scrollbar :deep(.el-scrollbar__thumb) {
    background-color: rgba(255, 255, 255, 0.3);
}

/* 主体容器 */
.body-container {
    height: calc(100vh - 150px); /* 调整高度以适应新增的70px菜单容器 */
    overflow: hidden;
}

/* 主内容区域 */
.main-content {
    background-color: #f5f7fa;
    border-left: 1px solid #e0e6ed;
    padding: 0;
    height: calc(100vh - 150px); /* 调整高度以适应新增的70px菜单容器 */
    overflow-y: auto;
    overflow-x: hidden;
    display: block;
}

.tags-container {
    background-color: #ffffff;
    padding: 10px 15px;
    border-bottom: 2px solid #e0e6ed;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    min-height: 50px;
}

.tags-container :deep(.el-tag) {
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 20px;
    font-weight: 500;
}

.tags-container :deep(.el-tag:hover) {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* 全屏状态下的优化 */
@media (min-width: 1200px) {
    .menu-banner {
        padding: 0 20px; /* 在全屏状态下进一步缩小两边距 */
    }
    
    .sidebar-menu {
        justify-content: space-between; /* 在大屏幕上均匀分布菜单项 */
    }
    
    .sidebar-menu :deep(.el-sub-menu__title),
    .sidebar-menu :deep(.el-menu-item) {
        min-width: 160px; /* 在全屏状态下进一步扩展宽度 */
        max-width: 220px;
        padding: 0 40px !important;
    }
}

/* 响应式设计 */
@media (max-width: 768px) {
    .header-container .flex {
        padding: 0 10px;
    }

    .username-text,
    .database-text {
        display: none;
    }
    
    /* 响应式调整 */
    .body-container,
    .main-content {
        height: calc(100vh - 150px); /* 移动端也保持一致的高度计算 */
    }
    
    .menu-banner {
        padding: 0 5px; /* 移动端也缩小边距 */
    }
    
    .sidebar-menu :deep(.el-sub-menu__title),
    .sidebar-menu :deep(.el-menu-item) {
        min-width: 120px;
        max-width: 180px;
        padding: 0 20px !important;
        font-size: 14px;
    }
}
</style>