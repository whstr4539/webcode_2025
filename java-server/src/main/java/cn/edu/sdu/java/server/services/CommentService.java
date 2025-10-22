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
 * 将接口与实现合并为单个类，提供评论相关的常用方法。
 */
@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final ForumPostRepository postRepository;

    @Autowired
    public CommentService(CommentRepository commentRepository, ForumPostRepository postRepository) {
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
    }

    @Transactional
    public Comment addComment(Long postId, Comment comment) {
        ForumPost post = postRepository.findByIdAndStatusNot(postId, ForumPost.Status.DELETED)
                .orElseThrow(() -> new IllegalArgumentException("post not found or deleted: " + postId));
        comment.setPost(post);
        comment.setParent(null);
        return commentRepository.save(comment);
    }

    @Transactional
    public Comment replyTo(Long postId, Long parentId, Comment reply) {
        ForumPost post = postRepository.findByIdAndStatusNot(postId, ForumPost.Status.DELETED)
                .orElseThrow(() -> new IllegalArgumentException("post not found or deleted: " + postId));
        Comment parent = commentRepository.findByIdAndStatusNot(parentId, Comment.Status.DELETED)
                .orElseThrow(() -> new IllegalArgumentException("parent comment not found or deleted: " + parentId));
        reply.setPost(post);
        reply.setParent(parent);
        Comment saved = commentRepository.save(reply);
        // 可选：维护父评论的 replies 集合（保证实体关系一致）
        parent.getReplies().add(saved);
        commentRepository.save(parent);
        return saved;
    }

    public Page<Comment> listByPost(Long postId, Pageable pageable) {
        return commentRepository.findByPostIdAndStatusNot(postId, Comment.Status.DELETED, pageable);
    }

    public List<Comment> listTopLevelByPost(Long postId) {
        return commentRepository.findByPostIdAndParentIsNullAndStatusNotOrderByCreatedAtAsc(postId, Comment.Status.DELETED);
    }

    public Optional<Comment> findByIdNotDeleted(Long id) {
        return commentRepository.findByIdAndStatusNot(id, Comment.Status.DELETED);
    }

    public long countByPost(Long postId) {
        return commentRepository.countByPostIdAndStatusNot(postId, Comment.Status.DELETED);
    }

    @Transactional
    public void softDelete(Long id) {
        int updated = commentRepository.updateStatusById(id, Comment.Status.DELETED);
        if (updated <= 0) {
            throw new IllegalArgumentException("comment not found: " + id);
        }
    }

    @Transactional
    public void deleteAllByPostId(Long postId) {
        commentRepository.deleteAllByPostId(postId);
    }
}
