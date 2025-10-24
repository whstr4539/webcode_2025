import { defineStore } from "pinia";
import {
  type MenuInfo, type UserInfo, SystemConfig
} from "~/infrastructure/models/store";
import { type JwtResponse, } from "~/infrastructure/models/login";

export const useAppStore = defineStore("app", {
  state: () => ({
    isAuthenticated: false,
    usernameSave: "",
    passwordSave: "",
    remember: false,
    userInfo: {
      loggedIn: false,
      username: "",
      perName: "",
      token: "",
      id: 0,
      role: '',
    } as UserInfo,

    systemConfig: {
      menuList: [] as MenuInfo[],
      dataBaseUserName: '',
    } as SystemConfig,
  }),
  actions: {
    async login(res: JwtResponse, isAuthenticated: boolean): Promise<void> {
      this.isAuthenticated = isAuthenticated;
      this.userInfo = {
        loggedIn: true,
        username: res.username,
        perName: res.perName,
        token: res.token,
        id: res.id,
        role: res.role,
      };
      // debug: log stored user info
      // eslint-disable-next-line no-console
      console.log('store.login -> userInfo:', this.userInfo);
    },
    logout() {
      this.userInfo = {
        loggedIn: false,
        username: "",
        perName: "",
        token: "",
        role: '',
        id: 0,
      };
      this.isAuthenticated = false;
    },
    async setNavi(menuList: MenuInfo[], dataBaseUserName: string): Promise<void> {
      this.systemConfig.menuList = menuList;
      // debug: log menu list received from backend
      // eslint-disable-next-line no-console
      console.log('store.setNavi -> menuList:', JSON.parse(JSON.stringify(menuList)));
      // Ensure forum route is visible in navigation when backend doesn't provide it
      const hasPath = (list: MenuInfo[], path: string): boolean => {
        for (const m of list) {
          if (m.path === path) return true;
          if (m.sList && m.sList.length && hasPath(m.sList, path)) return true;
        }
        return false;
      };
      if (!hasPath(this.systemConfig.menuList, "/forum")) {
        // If there's an existing "论坛管理" (or similar) parent, add the forum as its child
        const forumParent = this.systemConfig.menuList.find((m: MenuInfo) => {
          return typeof m.title === 'string' && m.title.includes('论坛');
        });
        if (forumParent) {
          forumParent.sList = forumParent.sList || [];
          // push forum child without leading slash (Navi.normalizePath will handle it)
          forumParent.sList.push({
            id: 9999,
            name: "Forum",
            path: "forum",
            title: "论坛",
            sList: [],
          } as MenuInfo);
        } else {
          // Add a safe, non-intrusive forum entry at the end of top-level menu if no parent found
          this.systemConfig.menuList.push({
            id: 9999,
            name: "Forum",
            path: "forum",
            title: "论坛",
            sList: [],
          } as MenuInfo);
        }
      }
      this.systemConfig.dataBaseUserName = dataBaseUserName;
    },
  },
  persist: {
    storage: localStorage,
    // debug: true,
    // afterRestore: (context: PiniaPluginContext) => {
    //   console.log(context);
    // },
  },
});