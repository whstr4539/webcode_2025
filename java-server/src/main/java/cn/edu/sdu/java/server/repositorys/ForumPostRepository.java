// java
package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.ForumPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {

    // 按状态分页
    Page<ForumPost> findAllByStatus(ForumPost.Status status, Pageable pageable);

    // 按作者分页
    Page<ForumPost> findByAuthorId(Long authorId, Pageable pageable);

    // 标题模糊搜索（忽略大小写）
    Page<ForumPost> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);

    // 查找非已删除的帖子
    Optional<ForumPost> findByIdAndStatusNot(Long id, ForumPost.Status statusToExclude);

    // 统计某状态的帖子数量
    long countByStatus(ForumPost.Status status);

    // 修改帖子状态（可用于软删除/恢复）
    @Modifying
    @Transactional
    @Query("update ForumPost p set p.status = :status where p.id = :id")
    int updateStatusById(@Param("id") Long id, @Param("status") ForumPost.Status status);

    // 可选：物理删除（JpaRepository 已有 deleteById），这里提供按作者批量删除示例
    @Modifying
    @Transactional
    @Query("delete from ForumPost p where p.authorId = :authorId")
    int deleteAllByAuthorId(@Param("authorId") Long authorId);
}
