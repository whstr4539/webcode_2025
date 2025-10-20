-- 创建志愿者活动表
CREATE TABLE IF NOT EXISTS volunteer (
    volunteer_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '志愿者活动ID',
    person_id INT COMMENT '人员ID',
    student_num VARCHAR(20) COMMENT '学号',
    student_name VARCHAR(50) COMMENT '学生姓名',
    activity_name VARCHAR(200) COMMENT '活动名称',
    activity_type VARCHAR(50) COMMENT '活动类型',
    organization VARCHAR(200) COMMENT '组织单位',
    location VARCHAR(200) COMMENT '活动地点',
    start_time DATETIME COMMENT '开始时间',
    end_time DATETIME COMMENT '结束时间',
    duration DOUBLE COMMENT '持续时间（小时）',
    description TEXT COMMENT '活动描述',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '状态（pending/approved/rejected）',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_person_id (person_id),
    INDEX idx_student_num (student_num),
    INDEX idx_status (status),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='志愿者活动表';
