package cn.edu.sdu.java.server.controllers;

import cn.edu.sdu.java.server.models.Volunteer;
import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.services.VolunteerService;
import cn.edu.sdu.java.server.util.CommonMethod;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/volunteer")
@CrossOrigin(origins = "*", maxAge = 3600)
public class VolunteerController {

    @Autowired
    private VolunteerService volunteerService;

    /**
     * 分页查询志愿服务记录
     */
    @PostMapping("/getVolunteerPageData")
    public DataResponse getVolunteerPageData(@RequestBody DataRequest dataRequest) {
        try {
            String searchKey = dataRequest.getString("searchKey");
            Integer currentPage = dataRequest.getInteger("currentPage");
            Integer pageSize = dataRequest.getInteger("pageSize");

            if (currentPage == null || currentPage < 1) {
                currentPage = 1;
            }
            if (pageSize == null || pageSize < 1) {
                pageSize = 10;
            }

            Page<Volunteer> page = volunteerService.getVolunteerPageData(searchKey, currentPage, pageSize);

            Map<String, Object> data = new HashMap<>();
            data.put("dataTotal", (int) page.getTotalElements());
            data.put("pageSize", pageSize);
            data.put("currentPage", currentPage);
            data.put("dataList", page.getContent());

            return CommonMethod.getReturnData(data);

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("查询失败：" + e.getMessage());
        }
    }

    /**
     * 获取志愿服务记录详情
     */
    @PostMapping("/getVolunteerInfo")
    public DataResponse getVolunteerInfo(@RequestBody DataRequest dataRequest) {
        try {
            Integer volunteerId = dataRequest.getInteger("volunteerId");
            if (volunteerId == null) {
                return CommonMethod.getReturnMessageError("参数错误：volunteerId不能为空");
            }

            Volunteer volunteer = volunteerService.getVolunteerInfo(volunteerId);
            if (volunteer == null) {
                return CommonMethod.getReturnMessageError("志愿服务记录不存在");
            }

            return CommonMethod.getReturnData(volunteer);

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("查询失败：" + e.getMessage());
        }
    }

    /**
     * 保存志愿服务记录（新增或修改）
     */
    @PostMapping("/volunteerEditSave")
    public DataResponse volunteerEditSave(@RequestBody DataRequest dataRequest) {
        try {
            // 前端发送的数据结构是 {data: {volunteer: volunteerData}}
            // 直接获取volunteer参数
            Object volunteerObj = dataRequest.get("volunteer");
            if (volunteerObj == null) {
                return CommonMethod.getReturnMessageError("参数错误：volunteer不能为空");
            }

            // 将Map转换为Volunteer对象
            Map<String, Object> volunteerMap = (Map<String, Object>) volunteerObj;
            Volunteer volunteer = new Volunteer();

            // 设置Volunteer对象的属性
            if (volunteerMap.get("volunteerId") != null) {
                volunteer.setVolunteerId(((Number) volunteerMap.get("volunteerId")).intValue());
            }
            if (volunteerMap.get("personId") != null) {
                volunteer.setPersonId(((Number) volunteerMap.get("personId")).intValue());
            }
            if (volunteerMap.get("studentNum") != null) {
                volunteer.setStudentNum(volunteerMap.get("studentNum").toString());
            }
            if (volunteerMap.get("studentName") != null) {
                volunteer.setStudentName(volunteerMap.get("studentName").toString());
            }
            if (volunteerMap.get("activityName") != null) {
                volunteer.setActivityName(volunteerMap.get("activityName").toString());
            }
            if (volunteerMap.get("activityType") != null) {
                volunteer.setActivityType(volunteerMap.get("activityType").toString());
            }
            if (volunteerMap.get("organization") != null) {
                volunteer.setOrganization(volunteerMap.get("organization").toString());
            }
            if (volunteerMap.get("location") != null) {
                volunteer.setLocation(volunteerMap.get("location").toString());
            }
            if (volunteerMap.get("startTime") != null) {
                String startTimeStr = volunteerMap.get("startTime").toString();
                try {
                    volunteer.setStartTime(java.time.LocalDateTime.parse(startTimeStr));
                } catch (Exception e) {
                    // 如果解析失败，尝试其他格式或设置为null
                    volunteer.setStartTime(null);
                }
            }
            if (volunteerMap.get("endTime") != null) {
                String endTimeStr = volunteerMap.get("endTime").toString();
                try {
                    volunteer.setEndTime(java.time.LocalDateTime.parse(endTimeStr));
                } catch (Exception e) {
                    // 如果解析失败，尝试其他格式或设置为null
                    volunteer.setEndTime(null);
                }
            }
            if (volunteerMap.get("duration") != null) {
                volunteer.setDuration(((Number) volunteerMap.get("duration")).doubleValue());
            }
            if (volunteerMap.get("description") != null) {
                volunteer.setDescription(volunteerMap.get("description").toString());
            }
            if (volunteerMap.get("status") != null) {
                volunteer.setStatus(volunteerMap.get("status").toString());
            }

            return volunteerService.volunteerEditSave(volunteer);

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("保存失败：" + e.getMessage());
        }
    }

    /**
     * 删除志愿服务记录
     */
    @PostMapping("/volunteerDelete")
    public DataResponse volunteerDelete(@RequestBody DataRequest dataRequest) {
        try {
            Integer volunteerId = dataRequest.getInteger("volunteerId");
            if (volunteerId == null) {
                return CommonMethod.getReturnMessageError("参数错误：volunteerId不能为空");
            }

            return volunteerService.volunteerDelete(volunteerId);

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("删除失败：" + e.getMessage());
        }
    }

    /**
     * 获取志愿服务记录列表用于导出
     */
    @PostMapping("/getVolunteerListExcl")
    public DataResponse getVolunteerListExcl(@RequestBody DataRequest dataRequest) {
        try {
            String searchKey = dataRequest.getString("searchKey");
            List<Volunteer> volunteerList = volunteerService.getVolunteerList(searchKey);

            return CommonMethod.getReturnData(volunteerList);

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("导出失败：" + e.getMessage());
        }
    }
}
