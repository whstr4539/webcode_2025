package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.Competition;
import cn.edu.sdu.java.server.models.Scholarship;
import cn.edu.sdu.java.server.models.Student;
import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.payload.response.OptionItem;
import cn.edu.sdu.java.server.payload.response.OptionItemList;
import cn.edu.sdu.java.server.repositorys.ScholarshipRepository;
import cn.edu.sdu.java.server.repositorys.StudentRepository;
import cn.edu.sdu.java.server.repositorys.CompetitionRepository;
import cn.edu.sdu.java.server.util.CommonMethod;
import org.springframework.data.relational.core.sql.In;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class CompetitionService {
    private final CompetitionRepository competitionRepository;
    private final StudentRepository studentRepository;
    public CompetitionService(CompetitionRepository competitionRepository, StudentRepository studentRepository) {
        this.competitionRepository = competitionRepository;
        this.studentRepository = studentRepository;
    }
    public OptionItemList getStudentItemOptionList( DataRequest dataRequest) {
        List<Student> sList = studentRepository.findStudentListByNumName("");  //数据库查询操作
        List<OptionItem> itemList = new ArrayList<>();
        for (Student s : sList) {
            itemList.add(new OptionItem( s.getPersonId(),s.getPersonId()+"", s.getPerson().getNum()+"-"+s.getPerson().getName()));
        }
        return new OptionItemList(0, itemList);
    }
    public DataResponse getCompetitionList(DataRequest dataRequest){
        Integer personId = dataRequest.getInteger("personId");
        if(personId == null)
            personId = 0;
        Integer competitionTypeId = dataRequest.getInteger("competitionTypeId");
        if(competitionTypeId == null)
            competitionTypeId = 0;
        String academicYear = dataRequest.getString("academicYear");

        List<Competition> sList = competitionRepository.findByStudentPersonIdAndCompetitionTypeIdAndAcademicYear(personId, competitionTypeId, academicYear);
        List<Map<String,Object>> dataList = new ArrayList<>();
        Map<String,Object> m;
        for(Competition c: sList){
            if(c == null || c.getStudent() == null || c.getStudent().getPerson() == null) {
                continue;
            }
            m = new HashMap<>();
            m.put("competitionTypeId",c.getCompetitionTypeId());
            m.put("personId",c.getStudent().getPersonId());
            m.put("competitionId",c.getCompetitionId());
            m.put("studentNum",c.getStudent().getPerson().getNum());
            m.put("studentName",c.getStudent().getPerson().getName());
            m.put("className",c.getStudent().getClassName());
            m.put("awardLevel",c.getAwardLevel());
            m.put("academicYear",c.getAcademicYear());
            dataList.add(m);
        }
        return CommonMethod.getReturnData(dataList);
    }
    public DataResponse competitionSave(DataRequest dataRequest) {
        Integer personId = dataRequest.getInteger("personId");
        Integer competitionTypeId = dataRequest.getInteger("competitionTypeId");
        String awardLevel = dataRequest.getString("awardLevel");
        String academicYear = dataRequest.getString("academicYear");
        String competitionName = dataRequest.getString("competitionName");
        Integer competitionId = dataRequest.getInteger("competitionId");
        Optional<Competition> op;
        Competition c = null;
        if(competitionId != null) {
            op = competitionRepository.findById(competitionId);
            if(op.isPresent())
                c = op.get();
        }
        if(c == null) {
            c = new Competition();
            c.setStudent(studentRepository.findById(personId).get());
        }
        c.setCompetitionTypeId(competitionTypeId);
        c.setAwardLevel(awardLevel);
        c.setAcademicYear(academicYear);
        c.setCompetitionName(competitionName);
        competitionRepository.save(c);
        return CommonMethod.getReturnMessageOK();
    }
    public DataResponse competitionDelete(DataRequest dataRequest){
        Integer competitionId = dataRequest.getInteger("competitionId");
        Optional<Competition> op;
        Competition c = null;
        if(competitionId != null) {
            op= competitionRepository.findById(competitionId);
            if(op.isPresent()) {
                c = op.get();
                competitionRepository.delete(c);
            }
        }
        return CommonMethod.getReturnMessageOK();
    }
}
