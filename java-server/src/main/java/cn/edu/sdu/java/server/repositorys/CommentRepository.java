package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.Comment;
import cn.edu.sdu.java.server.models.Comment.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {

    Page<Comment> findByPostIdAndStatusNot(Long postId, Status excludedStatus, Pageable pageable);

    List<Comment> findByPostIdAndParentIsNullAndStatusNotOrderByCreatedAtAsc(Long postId, Status excludedStatus);

    List<Comment> findByParentIdAndStatusNot(Long parentId, Status excludedStatus);

    long countByPostIdAndStatusNot(Long postId, Status excludedStatus);

    Optional<Comment> findByIdAndStatusNot(Long id, Status excludedStatus);

    @Modifying
    @Transactional
    @Query("update Comment c set c.status = :status where c.id = :id")
    int updateStatusById(@Param("id") Long id, @Param("status") Status status);

    @Modifying
    @Transactional
    @Query("delete from Comment c where c.post.id = :postId")
    int deleteAllByPostId(@Param("postId") Long postId);
}
