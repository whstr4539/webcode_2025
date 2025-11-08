package cn.edu.sdu.java.server.controllers;

import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.payload.response.OptionItemList;
import cn.edu.sdu.java.server.services.ForumPostService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/forumPost")
public class ForumPostController {
    private final ForumPostService forumPostService;
    
    public ForumPostController(ForumPostService forumPostService) {
        this.forumPostService = forumPostService;
    }
    
    @PostMapping("/getForumPostList")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse getForumPostList(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.getForumPostList(dataRequest);
    }
    
    @PostMapping("/getForumPostDetail")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse getForumPostDetail(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.getForumPostDetail(dataRequest);
    }
    
    @PostMapping("/forumPostSave")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse forumPostSave(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.forumPostSave(dataRequest);
    }
    
    @PostMapping("/forumPostDelete")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse forumPostDelete(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.forumPostDelete(dataRequest);
    }
    
    @PostMapping("/getCategoryOptionList")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public OptionItemList getCategoryOptionList(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.getCategoryOptionList(dataRequest);
    }
    
    @PostMapping("/likePost")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse likePost(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.likePost(dataRequest);
    }
    
    @PostMapping("/checkLikeStatus")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN') or hasRole('TEACHER')")
    public DataResponse checkLikeStatus(@Valid @RequestBody DataRequest dataRequest) {
        return forumPostService.checkLikeStatus(dataRequest);
    }
}