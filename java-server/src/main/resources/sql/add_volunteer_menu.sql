-- 添加志愿服务菜单项到菜单表
-- 首先检查是否已经存在志愿服务菜单项
SELECT COUNT(*) FROM menu WHERE name = 'Volunteer';

-- 如果不存在，则添加志愿服务菜单项
INSERT INTO menu (id, pid, name, title, userTypeIds) 
VALUES 
(100, NULL, 'Volunteer', '志愿服务', '1,2,3')  -- 1: ADMIN, 2: STUDENT, 3: TEACHER
ON DUPLICATE KEY UPDATE 
    pid = VALUES(pid),
    name = VALUES(name),
    title = VALUES(title),
    userTypeIds = VALUES(userTypeIds);
