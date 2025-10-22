package cn.edu.sdu.java.server.controllers;

import cn.edu.sdu.java.server.models.Comment;
import cn.edu.sdu.java.server.services.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class CommentController {

    private final CommentService commentService;

    @Autowired
    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<Comment> addComment(@PathVariable Long postId, @RequestBody Comment comment) {
        try {
            Comment saved = commentService.addComment(postId, comment);
            return ResponseEntity.created(URI.create("/api/comments/" + saved.getId())).body(saved);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/posts/{postId}/comments/{parentId}/reply")
    public ResponseEntity<Comment> reply(@PathVariable Long postId, @PathVariable Long parentId, @RequestBody Comment reply) {
        try {
            Comment saved = commentService.replyTo(postId, parentId, reply);
            return ResponseEntity.created(URI.create("/api/comments/" + saved.getId())).body(saved);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/posts/{postId}/comments")
    public ResponseEntity<Page<Comment>> listByPost(@PathVariable Long postId, Pageable pageable) {
        Page<Comment> page = commentService.listByPost(postId, pageable);
        return ResponseEntity.ok(page);
    }

    @GetMapping("/posts/{postId}/comments/top")
    public ResponseEntity<List<Comment>> listTopLevel(@PathVariable Long postId) {
        List<Comment> list = commentService.listTopLevelByPost(postId);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/comments/{id}")
    public ResponseEntity<Comment> getComment(@PathVariable Long id) {
        Optional<Comment> opt = commentService.findByIdNotDeleted(id);
        return opt.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/comments/{id}")
    public ResponseEntity<Void> softDelete(@PathVariable Long id) {
        try {
            commentService.softDelete(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/posts/{postId}/comments/physical")
    public ResponseEntity<Void> deleteAllByPost(@PathVariable Long postId) {
        commentService.deleteAllByPostId(postId);
        return ResponseEntity.noContent().build();
    }
}
