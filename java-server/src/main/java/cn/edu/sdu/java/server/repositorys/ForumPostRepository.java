package cn.edu.sdu.java.server.repositorys;

import cn.edu.sdu.java.server.models.ForumPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ForumPostRepository extends JpaRepository<ForumPost, Integer> {
    
    @Query(value = "from ForumPost fp where fp.status = 1 and (?1 = '' or fp.title like %?1% or fp.content like %?1% or fp.tags like %?1%) and (?2 = '' or fp.category = ?2) and (?3 = '' or fp.author.person.num = ?3) order by fp.isTop desc, fp.createTime desc")
    List<ForumPost> getForumPostList(String search, String category, String authorNum);
    
    @Query(value = "from ForumPost fp where fp.status = 1 and fp.isTop = true order by fp.createTime desc")
    List<ForumPost> findTopPosts();
    
    @Query(value = "from ForumPost fp where fp.status = 1 and fp.isHot = true order by fp.viewCount desc, fp.createTime desc")
    List<ForumPost> findHotPosts();
    
    @Query(value = "from ForumPost fp where fp.status = 1 and fp.author.personId = ?1 order by fp.createTime desc")
    List<ForumPost> findByAuthorId(Integer authorId);
    
    @Query(value = "from ForumPost fp where fp.status = 1 and fp.category = ?1 order by fp.createTime desc")
    List<ForumPost> findByCategory(String category);
}