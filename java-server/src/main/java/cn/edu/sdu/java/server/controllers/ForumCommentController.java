package cn.edu.sdu.java.server.controllers;

import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.services.ForumCommentService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/forumComment")
public class ForumCommentController {
    private final ForumCommentService forumCommentService;
    
    public ForumCommentController(ForumCommentService forumCommentService) {
        this.forumCommentService = forumCommentService;
    }

    @PostMapping("/getCommentList")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse getCommentList(@Valid @RequestBody DataRequest dataRequest) {
        return forumCommentService.getCommentList(dataRequest);
    }
    
    @PostMapping("/forumCommentSave")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse forumCommentSave(@Valid @RequestBody DataRequest dataRequest) {
        return forumCommentService.forumCommentSave(dataRequest);
    }
    
    @PostMapping("/forumCommentDelete")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse forumCommentDelete(@Valid @RequestBody DataRequest dataRequest) {
        return forumCommentService.forumCommentDelete(dataRequest);
    }
}