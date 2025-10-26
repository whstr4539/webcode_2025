package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.Volunteer;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface VolunteerService {

    /**
     * 分页查询志愿服务记录
     */
    Page<Volunteer> getVolunteerPageData(String searchKey, Integer currentPage, Integer pageSize,Integer personId);

    /**
     * 根据ID获取志愿服务记录
     */
    Volunteer getVolunteerInfo(Integer volunteerId);

    /**
     * 保存志愿服务记录（新增或修改）
     */
    DataResponse volunteerEditSave(Volunteer volunteer);

    /**
     * 删除志愿服务记录
     */
    DataResponse volunteerDelete(Integer volunteerId);

    /**
     * 获取所有志愿服务记录用于导出
     */
    List<Volunteer> getVolunteerList(String searchKey);
}
