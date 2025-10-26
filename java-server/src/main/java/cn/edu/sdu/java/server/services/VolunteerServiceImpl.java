package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.Volunteer;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.repositorys.VolunteerRepository;
import cn.edu.sdu.java.server.util.CommonMethod;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class VolunteerServiceImpl implements VolunteerService {

    @Autowired
    private VolunteerRepository volunteerRepository;

    @Override
    public Page<Volunteer> getVolunteerPageData(String searchKey, Integer currentPage, Integer pageSize,Integer personId) {
        Pageable pageable = PageRequest.of(currentPage - 1, pageSize);
        return volunteerRepository.findBySearchKeyandId(searchKey,personId,pageable);
    }

    @Override
    public Volunteer getVolunteerInfo(Integer volunteerId) {
        Optional<Volunteer> volunteer = volunteerRepository.findById(volunteerId);
        return volunteer.orElse(null);
    }

    @Override
    public DataResponse volunteerEditSave(Volunteer volunteer) {
        try {
            LocalDateTime now = LocalDateTime.now();

            // 新增记录 - 确保volunteerId为null，让数据库自动生成
            if (volunteer.getVolunteerId() == null || volunteer.getVolunteerId() == 0) {
                volunteer.setVolunteerId(null); // 强制设置为null，让数据库自动生成
                volunteer.setCreateTime(now);
                volunteer.setUpdateTime(now);
            } else {
                // 修改记录 - 先检查记录是否存在
                Optional<Volunteer> existingVolunteerOpt = volunteerRepository.findById(volunteer.getVolunteerId());
                if (existingVolunteerOpt.isPresent()) {
                    Volunteer existingVolunteer = existingVolunteerOpt.get();
                    volunteer.setCreateTime(existingVolunteer.getCreateTime());
                    volunteer.setUpdateTime(now);
                } else {
                    // 如果记录不存在，当作新增处理
                    volunteer.setVolunteerId(null);
                    volunteer.setCreateTime(now);
                    volunteer.setUpdateTime(now);
                }
            }

            // 设置默认值
            if (volunteer.getDuration() == null) {
                volunteer.setDuration(0.0);
            }
            if (volunteer.getStatus() == null || volunteer.getStatus().isEmpty()) {
                volunteer.setStatus("PENDING");
            }

            Volunteer savedVolunteer = volunteerRepository.save(volunteer);
            return CommonMethod.getReturnData(savedVolunteer.getVolunteerId());

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("保存失败：" + e.getMessage());
        }
    }

    @Override
    public DataResponse volunteerDelete(Integer volunteerId) {
        try {
            if (!volunteerRepository.existsById(volunteerId)) {
                return CommonMethod.getReturnMessageError("志愿服务记录不存在");
            }

            volunteerRepository.deleteById(volunteerId);
            return CommonMethod.getReturnMessageOK();

        } catch (Exception e) {
            e.printStackTrace();
            return CommonMethod.getReturnMessageError("删除失败：" + e.getMessage());
        }
    }

    @Override
    public List<Volunteer> getVolunteerList(String searchKey) {
        return volunteerRepository.findAllBySearchKey(searchKey);
    }
}
