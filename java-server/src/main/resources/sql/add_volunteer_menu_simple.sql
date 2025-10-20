-- 添加志愿服务菜单项到菜单表
INSERT INTO menu (id, pid, name, title, userTypeIds) 
VALUES 
(100, NULL, 'Volunteer', '志愿服务', '1,2,3')
ON DUPLICATE KEY UPDATE 
    pid = VALUES(pid),
    name = VALUES(name),
    title = VALUES(title),
    userTypeIds = VALUES(userTypeIds);
