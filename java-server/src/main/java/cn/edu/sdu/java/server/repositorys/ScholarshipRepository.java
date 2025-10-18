package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.Scholarship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
@Repository
public interface ScholarshipRepository extends JpaRepository<Scholarship,Integer>{
    List<Scholarship> findByStudentPersonId(Integer personId);
    @Query(value="from Scholarship where (?1=0 or student.personId=?1) and (?2=0 or scholarshipTypeId=?2) and (?3 is null or ?3='' or academicYear=?3)" )
    List<Scholarship> findByStudentPersonIdAndScholarshipTypeIdAndAcademicYear(Integer personId, Integer scholarshipTypeId, String academicYear);
}
