package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.Competition;
import cn.edu.sdu.java.server.models.Scholarship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
@Repository
public interface CompetitionRepository extends JpaRepository<Competition,Integer>{
    List<Competition> findByStudentPersonId(Integer personId);
    @Query(value="from Competition where (?1=0 or student.personId=?1) and (?2=0 or competitionTypeId=?2) and (?3 is null or ?3='' or academicYear=?3)" )
    List<Competition> findByStudentPersonIdAndCompetitionTypeIdAndAcademicYear(Integer personId, Integer CompetitionTypeId, String academicYear);
}
