package cn.edu.sdu.java.server.services;

import cn.edu.sdu.java.server.models.ForumLike;
import cn.edu.sdu.java.server.models.ForumPost;
import cn.edu.sdu.java.server.models.User;
import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.payload.response.OptionItem;
import cn.edu.sdu.java.server.payload.response.OptionItemList;
import cn.edu.sdu.java.server.repositorys.ForumLikeRepository;
import cn.edu.sdu.java.server.repositorys.ForumPostRepository;
import cn.edu.sdu.java.server.repositorys.UserRepository;
import cn.edu.sdu.java.server.util.CommonMethod;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class ForumPostService{
    private final ForumPostRepository forumPostRepository;
    private final UserRepository userRepository;
    private final ForumLikeRepository forumLikeRepository;

    public ForumPostService(ForumPostRepository forumPostRepository, UserRepository userRepository, ForumLikeRepository forumLikeRepository) {
        this.forumPostRepository = forumPostRepository;
        this.userRepository = userRepository;
        this.forumLikeRepository = forumLikeRepository;
    }

    public DataResponse getForumPostList(DataRequest dataRequest) {
        String roleName = CommonMethod.getRoleName();
        String userName = CommonMethod.getUsername();
        String search = dataRequest.getString("search");
        String category = dataRequest.getString("category");
        
        if (search == null) search = "";
        if (category == null) category = "";
        
        List<ForumPost> postList;
        
        // 根据角色权限设置查询条件
        switch (roleName) {
            case "ROLE_ADMIN":
                // 管理员可以查看所有帖子
                postList = forumPostRepository.getForumPostList(search, category, "");
                break;
            case "ROLE_TEACHER":
                // 教师可以查看所有帖子
                postList = forumPostRepository.getForumPostList(search, category, "");
                break;
            case "ROLE_STUDENT":
                // 学生可以查看所有帖子
                postList = forumPostRepository.getForumPostList(search, category, "");
                break;
            default:
                postList = new ArrayList<>();
                break;
        }
        
        List<Map<String, Object>> dataList = new ArrayList<>();
        Map<String, Object> map;
        
        for (ForumPost post : postList) {
            map = new HashMap<>();
            map.put("postId", post.getPostId());
            map.put("title", post.getTitle());
            map.put("content", post.getContent());
            map.put("authorName", post.getAuthor().getPerson().getName());
            map.put("authorNum", post.getAuthor().getPerson().getNum());
            map.put("viewCount", post.getViewCount());
            map.put("likeCount", post.getLikeCount());
            map.put("commentCount", post.getCommentCount());
            map.put("createTime", post.getCreateTime());
            map.put("updateTime", post.getUpdateTime());
            map.put("category", post.getCategory());
            map.put("isTop", post.getIsTop());
            map.put("isHot", post.getIsHot());
            map.put("tags", post.getTags());
            
            dataList.add(map);
        }
        
        return CommonMethod.getReturnData(dataList);
    }

    public DataResponse forumPostSave(DataRequest dataRequest) {
        String roleName = CommonMethod.getRoleName();
        String userName = CommonMethod.getUsername();
        
        // 检查权限 - 只有登录用户才能发帖
        if (userName == null || userName.isEmpty()) {
            return CommonMethod.getReturnMessageError("请先登录");
        }
        
        Integer postId = dataRequest.getInteger("postId");
        String title = dataRequest.getString("title");
        String content = dataRequest.getString("content");
        String category = dataRequest.getString("category");
        String tags = dataRequest.getString("tags");
        Boolean isTop = dataRequest.getBoolean("isTop");
        
        // 验证必填字段
        if (title == null || title.trim().isEmpty()) {
            return CommonMethod.getReturnMessageError("标题不能为空");
        }
        if (content == null || content.trim().isEmpty()) {
            return CommonMethod.getReturnMessageError("内容不能为空");
        }
        
        ForumPost post;
        
        if (postId != null && postId > 0) {
            // 编辑现有帖子
            Optional<ForumPost> op = forumPostRepository.findById(postId);
            if (op.isPresent()) {
                post = op.get();
                // 检查权限 - 只有作者或管理员可以编辑
                if (!post.getAuthor().getUserName().equals(userName) && !"ROLE_ADMIN".equals(roleName)) {
                    return CommonMethod.getReturnMessageError("没有权限编辑此帖子");
                }
            } else {
                return CommonMethod.getReturnMessageError("帖子不存在");
            }
        } else {
            // 创建新帖子
            post = new ForumPost();
            Optional<User> userOptional = userRepository.findByUserName(userName);
            if (!userOptional.isPresent()) {
                return CommonMethod.getReturnMessageError("用户不存在");
            }
            post.setAuthor(userOptional.get());
            post.setCreateTime(new Date());
            post.setViewCount(0);
            post.setLikeCount(0);
            post.setCommentCount(0);
            post.setStatus(1);
        }
        
        post.setTitle(title.trim());
        post.setContent(content.trim());
        post.setCategory(category);
        post.setTags(tags);
        post.setIsTop(isTop != null ? isTop : false);
        post.setUpdateTime(new Date());
        
        // 只有管理员可以设置热门
        if ("ROLE_ADMIN".equals(roleName)) {
            Boolean isHot = dataRequest.getBoolean("isHot");
            post.setIsHot(isHot != null ? isHot : false);
        }
        
        forumPostRepository.save(post);
        return CommonMethod.getReturnMessageOK();
    }

    public DataResponse forumPostDelete(DataRequest dataRequest) {
        String roleName = CommonMethod.getRoleName();
        String userName = CommonMethod.getUsername();
        
        Integer postId = dataRequest.getInteger("postId");
        
        if (postId == null || postId <= 0) {
            return CommonMethod.getReturnMessageError("帖子ID无效");
        }
        
        Optional<ForumPost> op = forumPostRepository.findById(postId);
        if (!op.isPresent()) {
            return CommonMethod.getReturnMessageError("帖子不存在");
        }
        
        ForumPost post = op.get();
        
        // 检查权限 - 只有作者或管理员可以删除
        if (!post.getAuthor().getUserName().equals(userName) && !"ROLE_ADMIN".equals(roleName)) {
            return CommonMethod.getReturnMessageError("没有权限删除此帖子");
        }
        
        // 软删除
        post.setStatus(0);
        forumPostRepository.save(post);
        
        return CommonMethod.getReturnMessageOK();
    }

    public DataResponse likePost(DataRequest dataRequest) {
        String userName = CommonMethod.getUsername();
        
        // 检查权限 - 只有登录用户才能点赞
        if (userName == null || userName.isEmpty()) {
            return CommonMethod.getReturnMessageError("请先登录");
        }
        
        Integer postId = dataRequest.getInteger("postId");
        
        if (postId == null || postId <= 0) {
            return CommonMethod.getReturnMessageError("帖子ID无效");
        }
        
        Optional<ForumPost> op = forumPostRepository.findById(postId);
        if (!op.isPresent() || op.get().getStatus() == 0) {
            return CommonMethod.getReturnMessageError("帖子不存在或已被删除");
        }
        
        ForumPost post = op.get();
        
        // 获取当前用户
        Optional<User> userOptional = userRepository.findByUserName(userName);
        if (!userOptional.isPresent()) {
            return CommonMethod.getReturnMessageError("用户不存在");
        }
        User user = userOptional.get();
        
        // 检查用户是否已经点赞过该帖子
        Optional<ForumLike> likeOptional = forumLikeRepository.findByPostIdAndUserId(postId, user.getPersonId());
        
        if (likeOptional.isPresent()) {
            // 用户已经点赞过，执行取消点赞操作
            ForumLike like = likeOptional.get();
            if (like.getStatus() == 1) {
                // 当前是点赞状态，取消点赞
                like.setStatus(0);
                like.setUpdateTime(LocalDateTime.now());
                forumLikeRepository.save(like);
                
                // 减少点赞数
                post.setLikeCount(Math.max(0, post.getLikeCount() - 1));
                forumPostRepository.save(post);
                
                Map<String, Object> result = new HashMap<>();
                result.put("action", "unlike");
                result.put("likeCount", post.getLikeCount());
                return CommonMethod.getReturnData(result);
            } else {
                // 当前是取消点赞状态，重新点赞
                like.setStatus(1);
                like.setUpdateTime(LocalDateTime.now());
                forumLikeRepository.save(like);
                
                // 增加点赞数
                post.setLikeCount(post.getLikeCount() + 1);
                forumPostRepository.save(post);
                
                Map<String, Object> result = new HashMap<>();
                result.put("action", "like");
                result.put("likeCount", post.getLikeCount());
                return CommonMethod.getReturnData(result);
            }
        } else {
            // 用户没有点赞过，创建新的点赞记录
            ForumLike like = new ForumLike();
            like.setPostId(postId);
            like.setUserId(user.getPersonId());
            like.setCreateTime(LocalDateTime.now());
            like.setUpdateTime(LocalDateTime.now());
            like.setStatus(1);
            forumLikeRepository.save(like);
            
            // 增加点赞数
            post.setLikeCount(post.getLikeCount() + 1);
            forumPostRepository.save(post);
            
            Map<String, Object> result = new HashMap<>();
            result.put("action", "like");
            result.put("likeCount", post.getLikeCount());
            return CommonMethod.getReturnData(result);
        }
    }
    
    public DataResponse getForumPostDetail(DataRequest dataRequest) {
        Integer postId = dataRequest.getInteger("postId");
        
        if (postId == null || postId <= 0) {
            return CommonMethod.getReturnMessageError("帖子ID无效");
        }
        
        Optional<ForumPost> op = forumPostRepository.findById(postId);
        if (!op.isPresent() || op.get().getStatus() == 0) {
            return CommonMethod.getReturnMessageError("帖子不存在或已被删除");
        }
        
        ForumPost post = op.get();
        
        // 增加浏览量
        post.setViewCount(post.getViewCount() + 1);
        forumPostRepository.save(post);
        
        Map<String, Object> data = new HashMap<>();
        data.put("postId", post.getPostId());
        data.put("title", post.getTitle());
        data.put("content", post.getContent());
        data.put("authorName", post.getAuthor().getPerson().getName());
        data.put("authorNum", post.getAuthor().getPerson().getNum());
        data.put("viewCount", post.getViewCount());
        data.put("likeCount", post.getLikeCount());
        data.put("commentCount", post.getCommentCount());
        data.put("createTime", post.getCreateTime());
        data.put("updateTime", post.getUpdateTime());
        data.put("category", post.getCategory());
        data.put("isTop", post.getIsTop());
        data.put("isHot", post.getIsHot());
        data.put("tags", post.getTags());
        
        return CommonMethod.getReturnData(data);
    }

    public OptionItemList getCategoryOptionList(DataRequest dataRequest) {
        List<OptionItem> itemList = new ArrayList<>();
        
        // 预定义的分类选项
        itemList.add(new OptionItem(1, "1", "学习交流"));
        itemList.add(new OptionItem(2, "2", "校园生活"));
        itemList.add(new OptionItem(3, "3", "问题求助"));
        itemList.add(new OptionItem(4, "4", "资源共享"));
        itemList.add(new OptionItem(5, "5", "活动通知"));
        
        return new OptionItemList(0, itemList);
    }
    
    public void updateCommentCount(Integer postId, int increment) {
        ForumPost post = forumPostRepository.findById(postId).orElse(null);
        if (post != null) {
            post.setCommentCount(Math.max(0, post.getCommentCount() + increment));
            forumPostRepository.save(post);
        }
    }
    
    public DataResponse checkLikeStatus(DataRequest dataRequest) {
        String userName = CommonMethod.getUsername();
        
        // 检查权限 - 只有登录用户才能检查点赞状态
        if (userName == null || userName.isEmpty()) {
            return CommonMethod.getReturnMessageError("请先登录");
        }
        
        Integer postId = dataRequest.getInteger("postId");
        
        if (postId == null || postId <= 0) {
            return CommonMethod.getReturnMessageError("帖子ID无效");
        }
        
        Optional<ForumPost> op = forumPostRepository.findById(postId);
        if (!op.isPresent() || op.get().getStatus() == 0) {
            return CommonMethod.getReturnMessageError("帖子不存在或已被删除");
        }
        
        // 获取当前用户
        Optional<User> userOptional = userRepository.findByUserName(userName);
        if (!userOptional.isPresent()) {
            return CommonMethod.getReturnMessageError("用户不存在");
        }
        User user = userOptional.get();
        
        // 检查用户是否已经点赞过该帖子
        Optional<ForumLike> likeOptional = forumLikeRepository.findByPostIdAndUserId(postId, user.getPersonId());
        
        Map<String, Object> result = new HashMap<>();
        if (likeOptional.isPresent()) {
            ForumLike like = likeOptional.get();
            result.put("isLiked", like.getStatus() == 1);
        } else {
            result.put("isLiked", false);
        }
        
        return CommonMethod.getReturnData(result);
    }
}