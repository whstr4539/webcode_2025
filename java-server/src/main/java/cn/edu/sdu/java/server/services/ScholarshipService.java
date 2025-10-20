package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.Scholarship;
import cn.edu.sdu.java.server.models.Student;
import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.payload.response.OptionItem;
import cn.edu.sdu.java.server.payload.response.OptionItemList;
import cn.edu.sdu.java.server.repositorys.StudentRepository;
import cn.edu.sdu.java.server.repositorys.ScholarshipRepository;
import cn.edu.sdu.java.server.util.CommonMethod;
import org.springframework.data.relational.core.sql.In;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class ScholarshipService {
    private final ScholarshipRepository scholarshipRepository;
    private final StudentRepository studentRepository;
    public ScholarshipService(ScholarshipRepository scholarshipRepository, StudentRepository studentRepository) {
        this.scholarshipRepository = scholarshipRepository;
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
    public DataResponse getScholarshipList(DataRequest dataRequest){
        Integer personId = dataRequest.getInteger("personId");
        if(personId == null)
            personId = 0;
        Integer scholarshipTypeId = dataRequest.getInteger("scholarshipTypeId");
        if(scholarshipTypeId == null)
            scholarshipTypeId = 0;
        String academicYear = dataRequest.getString("academicYear");

        List<Scholarship> sList = scholarshipRepository.findByStudentPersonIdAndScholarshipTypeIdAndAcademicYear(personId, scholarshipTypeId, academicYear);
        List<Map<String,Object>> dataList = new ArrayList<>();
        Map<String,Object> m;
            for(Scholarship s: sList){
                if(s == null || s.getStudent() == null || s.getStudent().getPerson() == null) {
                    continue;
                }
                m = new HashMap<>();
                m.put("scholarshipTypeId",s.getScholarshipTypeId());
                m.put("personId",s.getStudent().getPersonId());
                m.put("scholarshipId",s.getScholarshipId());
                m.put("studentNum",s.getStudent().getPerson().getNum());
                m.put("studentName",s.getStudent().getPerson().getName());
                m.put("className",s.getStudent().getClassName());
                m.put("amount",s.getAmount());
                m.put("academicYear",s.getAcademicYear());
                dataList.add(m);
            }
        return CommonMethod.getReturnData(dataList);
    }
    public DataResponse scholarshipSave(DataRequest dataRequest) {
        Integer personId = dataRequest.getInteger("personId");
        Integer scholarshipTypeId = dataRequest.getInteger("scholarshipTypeId");
        Integer amount = dataRequest.getInteger("amount");
        String academicYear = dataRequest.getString("academicYear");
        String scholarshipName = dataRequest.getString("scholarshipName");
        Integer scholarshipId = dataRequest.getInteger("scholarshipId");
        Optional<Scholarship> op;
        Scholarship s = null;
        if(scholarshipId != null) {
            op = scholarshipRepository.findById(scholarshipId);
            if(op.isPresent())
                s = op.get();
        }
        if(s == null) {
            s = new Scholarship();
            s.setStudent(studentRepository.findById(personId).get());
        }
        s.setScholarshipTypeId(scholarshipTypeId);
        s.setAmount(amount);
        s.setAcademicYear(academicYear);
        s.setScholarshipName(scholarshipName);
        scholarshipRepository.save(s);
        return CommonMethod.getReturnMessageOK();
    }
    public DataResponse scholarshipDelete(DataRequest dataRequest){
        Integer scholarshipId = dataRequest.getInteger("scholarshipId");
        Optional<Scholarship> op;
        Scholarship s = null;
        if(scholarshipId != null) {
            op= scholarshipRepository.findById(scholarshipId);
            if(op.isPresent()) {
                s = op.get();
                scholarshipRepository.delete(s);
            }
        }
        return CommonMethod.getReturnMessageOK();
    }
}
