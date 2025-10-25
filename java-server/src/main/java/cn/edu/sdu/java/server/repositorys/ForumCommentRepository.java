package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.ForumComment;
import cn.edu.sdu.java.server.models.ForumPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ForumCommentRepository extends JpaRepository<ForumComment, Integer> {
    
    @Query(value = "from ForumComment fc where fc.status = 1 and fc.post.postId = ?1 order by fc.createTime asc")
    List<ForumComment> findByPostId(Integer postId);
    
    @Query(value = "from ForumComment fc where fc.status = 1 and fc.author.personId = ?1 order by fc.createTime desc")
    List<ForumComment> findByAuthorId(Integer authorId);
}