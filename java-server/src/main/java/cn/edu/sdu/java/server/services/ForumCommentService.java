package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.ForumComment;
import cn.edu.sdu.java.server.models.ForumPost;
import cn.edu.sdu.java.server.models.User;
import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.repositorys.ForumCommentRepository;
import cn.edu.sdu.java.server.repositorys.ForumPostRepository;
import cn.edu.sdu.java.server.repositorys.UserRepository;
import cn.edu.sdu.java.server.util.CommonMethod;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ForumCommentService {
    private final ForumCommentRepository forumCommentRepository;
    private final ForumPostRepository forumPostRepository;
    private final UserRepository userRepository;

    public ForumCommentService(ForumCommentRepository forumCommentRepository, ForumPostRepository forumPostRepository, UserRepository userRepository) {
        this.forumCommentRepository = forumCommentRepository;
        this.forumPostRepository = forumPostRepository;
        this.userRepository = userRepository;
    }

    public DataResponse getCommentList(DataRequest dataRequest) {
        Integer postId = dataRequest.getInteger("postId");
        
        if (postId == null || postId <= 0) {
            return CommonMethod.getReturnMessageError("帖子ID无效");
        }
        
        List<ForumComment> commentList = forumCommentRepository.findByPostId(postId);
        
        List<Map<String, Object>> dataList = new ArrayList<>();
        Map<String, Object> map;
        
        for (ForumComment comment : commentList) {
            map = new HashMap<>();
            map.put("commentId", comment.getCommentId());
            map.put("content", comment.getContent());
            map.put("authorName", comment.getAuthor().getPerson().getName());
            map.put("authorNum", comment.getAuthor().getPerson().getNum());
            map.put("createTime", comment.getCreateTime());
            map.put("updateTime", comment.getUpdateTime());
            
            dataList.add(map);
        }
        
        return CommonMethod.getReturnData(dataList);
    }

    public DataResponse forumCommentSave(DataRequest dataRequest) {
        String userName = CommonMethod.getUsername();
        
        // 检查权限 - 只有登录用户才能评论
        if (userName == null || userName.isEmpty()) {
            return CommonMethod.getReturnMessageError("请先登录");
        }
        
        Integer commentId = dataRequest.getInteger("commentId");
        Integer postId = dataRequest.getInteger("postId");
        String content = dataRequest.getString("content");
        
        // 验证必填字段
        if (postId == null || postId <= 0) {
            return CommonMethod.getReturnMessageError("帖子ID无效");
        }
        if (content == null || content.trim().isEmpty()) {
            return CommonMethod.getReturnMessageError("评论内容不能为空");
        }
        
        ForumComment comment;
        
        if (commentId != null && commentId > 0) {
            // 编辑现有评论
            Optional<ForumComment> op = forumCommentRepository.findById(commentId);
            if (op.isPresent()) {
                comment = op.get();
                // 检查权限 - 只有作者或管理员可以编辑
                if (!comment.getAuthor().getUserName().equals(userName) && !"ROLE_ADMIN".equals(CommonMethod.getRoleName())) {
                    return CommonMethod.getReturnMessageError("没有权限编辑此评论");
                }
            } else {
                return CommonMethod.getReturnMessageError("评论不存在");
            }
        } else {
            // 创建新评论
            comment = new ForumComment();
            Optional<User> userOptional = userRepository.findByUserName(userName);
            if (!userOptional.isPresent()) {
                return CommonMethod.getReturnMessageError("用户不存在");
            }
            comment.setAuthor(userOptional.get());
            comment.setCreateTime(new Date());
            Optional<ForumPost> postOptional = forumPostRepository.findById(postId);
            if (!postOptional.isPresent()) {
                return CommonMethod.getReturnMessageError("帖子不存在");
            }
            comment.setPost(postOptional.get());
            // 增加帖子的评论数
            ForumPost post = postOptional.get();
            post.setCommentCount(post.getCommentCount() + 1);
            forumPostRepository.save(post);
        }
        
        comment.setContent(content.trim());
        comment.setUpdateTime(new Date());
        
        forumCommentRepository.save(comment);
        return CommonMethod.getReturnMessageOK();
    }

    public DataResponse forumCommentDelete(DataRequest dataRequest) {
        String roleName = CommonMethod.getRoleName();
        String userName = CommonMethod.getUsername();
        
        Integer commentId = dataRequest.getInteger("commentId");
        
        if (commentId == null || commentId <= 0) {
            return CommonMethod.getReturnMessageError("评论ID无效");
        }
        
        Optional<ForumComment> op = forumCommentRepository.findById(commentId);
        if (!op.isPresent()) {
            return CommonMethod.getReturnMessageError("评论不存在");
        }
        
        ForumComment comment = op.get();
        
        // 检查权限 - 只有作者或管理员可以删除
        if (!comment.getAuthor().getUserName().equals(userName) && !"ROLE_ADMIN".equals(roleName)) {
            return CommonMethod.getReturnMessageError("没有权限删除此评论");
        }
        
        // 软删除
        comment.setStatus(0);
        forumCommentRepository.save(comment);
        
        // 减少帖子的评论数
        ForumPost post = comment.getPost();
        post.setCommentCount(Math.max(0, post.getCommentCount() - 1));
        forumPostRepository.save(post);
        
        return CommonMethod.getReturnMessageOK();
    }
}