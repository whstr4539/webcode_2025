package cn.edu.sdu.java.server.controllers;

import cn.edu.sdu.java.server.models.ForumPost;
import cn.edu.sdu.java.server.services.ForumPostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import cn.edu.sdu.java.server.services.UserDetailsImpl;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Optional;

@RestController
@RequestMapping("/api/posts")
public class ForumPostController {

    private final ForumPostService postService;

    @Autowired
    public ForumPostController(ForumPostService postService) {
        this.postService = postService;
    }

    @PostMapping
    public ResponseEntity<ForumPost> create(@RequestBody ForumPost post, org.springframework.security.core.Authentication authentication) {
        // If user is authenticated, fill authorId/authorName from injected Authentication
        try {
            Object principal = authentication != null ? authentication.getPrincipal() : null;
            // debug log principal info
            System.out.println("ForumPostController.create principal=" + String.valueOf(principal) + " class=" + (principal!=null?principal.getClass().getName():"null"));
            if (principal instanceof UserDetailsImpl) {
                UserDetailsImpl user = (UserDetailsImpl) principal;
                System.out.println("ForumPostController.create user.id=" + user.getId() + " perName=" + user.getPerName());
                if (user.getId() != null) {
                    post.setAuthorId(user.getId().longValue());
                }
                if (user.getPerName() != null) {
                    post.setAuthorName(user.getPerName());
                }
            } else if (authentication != null && authentication.getName() != null) {
                // fallback: use the principal name (usually username) as authorName so frontend can display something
                post.setAuthorName(authentication.getName());
            }
        } catch (Exception ignore) {
            // ignore - if authentication not available, leave author fields as-is
            ignore.printStackTrace();
        }
        ForumPost saved = postService.create(post);
        // ensure response contains authorName (fallback to authentication name) even if DB didn't persist the column
        try {
            if ((saved.getAuthorName() == null || saved.getAuthorName().isEmpty()) && authentication != null) {
                saved.setAuthorName(authentication.getName());
            }
        } catch (Exception ignore) { }
        return ResponseEntity.created(URI.create("/api/posts/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ForumPost> update(@PathVariable Long id, @RequestBody ForumPost updated) {
        try {
            ForumPost saved = postService.update(id, updated);
            return ResponseEntity.ok(saved);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ForumPost> get(@PathVariable Long id) {
        Optional<ForumPost> opt = postService.findByIdNotDeleted(id);
        return opt.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<Page<ForumPost>> list(
            @RequestParam(required = false) ForumPost.Status status,
            Pageable pageable) {
        Page<ForumPost> page = (status == null) ? postService.listAll(pageable)
                : postService.listByStatus(status, pageable);
        return ResponseEntity.ok(page);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> softDelete(@PathVariable Long id) {
        try {
            postService.softDelete(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/restore")
    public ResponseEntity<Void> restore(@PathVariable Long id) {
        postService.restore(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/physical")
    public ResponseEntity<Void> deletePhysical(@PathVariable Long id) {
        postService.deletePhysical(id);
        return ResponseEntity.noContent().build();
    }
}
