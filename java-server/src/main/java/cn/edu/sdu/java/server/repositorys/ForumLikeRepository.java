package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.ForumLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface ForumLikeRepository extends JpaRepository<ForumLike, Integer> {
    
    // 根据帖子ID和用户ID查找点赞记录
    Optional<ForumLike> findByPostIdAndUserId(Integer postId, Integer userId);
    
    // 统计帖子的点赞数量
    @Query("SELECT COUNT(fl) FROM ForumLike fl WHERE fl.postId = :postId AND fl.status = 1")
    Long countByPostIdAndStatus(@Param("postId") Integer postId);
    
    // 更新点赞状态
    @Modifying
    @Transactional
    @Query("UPDATE ForumLike fl SET fl.status = :status, fl.updateTime = CURRENT_TIMESTAMP WHERE fl.postId = :postId AND fl.userId = :userId")
    int updateStatusByPostIdAndUserId(@Param("postId") Integer postId, @Param("userId") Integer userId, @Param("status") Integer status);
    
    // 检查用户是否已经点赞过某个帖子
    @Query("SELECT CASE WHEN COUNT(fl) > 0 THEN true ELSE false END FROM ForumLike fl WHERE fl.postId = :postId AND fl.userId = :userId AND fl.status = 1")
    boolean existsByPostIdAndUserIdAndStatus(@Param("postId") Integer postId, @Param("userId") Integer userId);
}