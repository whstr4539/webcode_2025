package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.Comment;
import cn.edu.sdu.java.server.models.ForumPost;
import cn.edu.sdu.java.server.repositorys.CommentRepository;
import cn.edu.sdu.java.server.repositorys.ForumPostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * 将接口与实现合并为单个类，提供帖子相关的常用方法。
 */
@Service
public class ForumPostService {

    private final ForumPostRepository postRepository;
    private final CommentRepository commentRepository;

    @Autowired
    public ForumPostService(ForumPostRepository postRepository, CommentRepository commentRepository) {
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
    }

    @Transactional
    public ForumPost create(ForumPost post) {
        return postRepository.save(post);
    }

    @Transactional
    public ForumPost update(Long id, ForumPost updated) {
        ForumPost existing = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("post not found: " + id));
        if (updated.getTitle() != null) existing.setTitle(updated.getTitle());
        if (updated.getContent() != null) existing.setContent(updated.getContent());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getAuthorName() != null) existing.setAuthorName(updated.getAuthorName());
        return postRepository.save(existing);
    }

    public Optional<ForumPost> findByIdNotDeleted(Long id) {
        return postRepository.findByIdAndStatusNot(id, ForumPost.Status.DELETED);
    }

    public Page<ForumPost> listByStatus(ForumPost.Status status, Pageable pageable) {
        return postRepository.findAllByStatus(status, pageable);
    }

    public Page<ForumPost> listAll(Pageable pageable) {
        return postRepository.findAll(pageable);
    }

    public long countByStatus(ForumPost.Status status) {
        return postRepository.countByStatus(status);
    }

    /**
     * 软删除：将帖子标记为 DELETED，并递归软删除该帖下的所有评论（通过逐条 updateStatusById）。
     */
    @Transactional
    public void softDelete(Long id) {
        int updated = postRepository.updateStatusById(id, ForumPost.Status.DELETED);
        if (updated <= 0) {
            throw new IllegalArgumentException("post not found: " + id);
        }
        // 软删除该帖的所有评论（先查顶层评论并递归）
        List<Comment> topComments = commentRepository.findByPostIdAndParentIsNullAndStatusNotOrderByCreatedAtAsc(id, Comment.Status.DELETED);
        for (Comment c : topComments) {
            softDeleteCommentRecursive(c);
        }
    }

    private void softDeleteCommentRecursive(Comment comment) {
        commentRepository.updateStatusById(comment.getId(), Comment.Status.DELETED);
        // 访问 replies 在事务内会触发 LAZY 加载
        if (comment.getReplies() != null) {
            for (Comment r : comment.getReplies()) {
                if (r.getStatus() != Comment.Status.DELETED) {
                    softDeleteCommentRecursive(r);
                }
            }
        }
    }

    @Transactional
    public void restore(Long id) {
        postRepository.updateStatusById(id, ForumPost.Status.PUBLISHED);
        // 不自动恢复评论，按需实现
    }

    @Transactional
    public void deletePhysical(Long id) {
        // 先物理删除评论，再删除帖子
        commentRepository.deleteAllByPostId(id);
        postRepository.deleteById(id);
    }
}
