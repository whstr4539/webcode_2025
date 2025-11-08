<template>
  <div class="login-container">
    <div class="login-wrapper">
      <el-form :model="loginReq" class="login-form">
        <div class="login-title">用户登录</div>
        <el-form-item>
          <el-input v-model="loginReq.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item>
          <el-input type="password" v-model="loginReq.password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-button" @click="loginSubmit()">登录</el-button>
        </el-form-item>
        <div class="login-tip">
          温馨提示：<br>
          用户名为"职工号／学号"，初始密码为123456。
        </div>
      </el-form>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { container } from '~/inverfiy.config';
import { ID_APP_PRESENTER, ID_LOGIN_SERVICE } from '~/types';
import { AppPresenter } from "~/infrastructure/presenters/app-presenter";
import { reactive } from 'vue'
import { LoginRequest } from './infrastructure/models/login';
//const loginReq: LoginRequest = reactive({ username: '2022030001', password: '123456', code: '' });
const loginReq: LoginRequest = reactive({ username: 'admin', password: '123456', code: '' });

const appPresenter = container.get<AppPresenter>(ID_APP_PRESENTER);
const loginSubmit = async () => {
  await appPresenter.enterApp(loginReq);
};

</script>

<style scoped>
.login-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-image: url('/login_pic.png');
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
  image-rendering: high-quality;
  image-rendering: -webkit-optimize-contrast;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-wrapper {
  background: rgba(255, 255, 255, 0.95);
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  width: 300px;
  height: 300px; 
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.login-title {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  width: 100%;
}

.login-tip {
  text-align: center;
  font-size: 12px;
  color: #666;
  margin-top: 0;
  line-height: 1.5;
  padding: 8px 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
  width: 280px;
  /*border-left: 3px solid #667eea;*/
}


.login-form :deep(.el-form-item) {
  width: 280px;
  display: flex;
  justify-content: center;
  margin-bottom: 0;
}

.login-form :deep(.el-form-item__content) {
  width: 280px;
  display: flex;
  justify-content: center;
}

.login-form :deep(.el-input) {
  width: 280px;
}

.login-form :deep(.el-input__inner) {
  width: 200px;
  border-radius: 8px;
  border: none;
  transition: all 0.3s ease;
}

.login-form :deep(.el-input__inner:focus) {
  border:  #667eea;
}

.login-button {
  width: 280px;
  height: 45px;
  border-radius: 8px;
  /*background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);*/
  background-color: #AA0000;
  border: none;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  transition: all 0.3s ease;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
}

/* 添加一些动画效果 */
.login-wrapper {
  animation: slideIn 0.6s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
