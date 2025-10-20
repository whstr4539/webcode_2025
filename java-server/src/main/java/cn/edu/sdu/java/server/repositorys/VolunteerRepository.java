package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.Volunteer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VolunteerRepository extends JpaRepository<Volunteer, Integer> {

        @Query("SELECT v FROM Volunteer v WHERE " +
                        "(:searchKey IS NULL OR :searchKey = '' OR " +
                        "v.studentNum LIKE %:searchKey% OR " +
                        "v.studentName LIKE %:searchKey% OR " +
                        "v.activityName LIKE %:searchKey%)")
        Page<Volunteer> findBySearchKey(@Param("searchKey") String searchKey, Pageable pageable);

        @Query("SELECT v FROM Volunteer v WHERE " +
                        "(:searchKey IS NULL OR :searchKey = '' OR " +
                        "v.studentNum LIKE %:searchKey% OR " +
                        "v.studentName LIKE %:searchKey% OR " +
                        "v.activityName LIKE %:searchKey%)")
        List<Volunteer> findAllBySearchKey(@Param("searchKey") String searchKey);
}
