-- 数据初始化脚本
-- 添加志愿服务菜单项

-- 检查是否已经存在志愿服务菜单项，如果不存在则添加
INSERT INTO menu (id, pid, name, title, userTypeIds) 
SELECT 100, NULL, 'Volunteer', '志愿服务', '1,2,3'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM menu WHERE name = 'Volunteer');

-- 显示当前菜单项
SELECT * FROM menu WHERE name = 'Volunteer';
